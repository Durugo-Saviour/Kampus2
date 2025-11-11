"use server";

import prisma from "@/lib/prisma";
import { getDbUserId } from "./user.action";
import { revalidatePath } from "next/cache";
import { UTApi } from "uploadthing/server";
import { clerkClient } from "@clerk/clerk-sdk-node";
const utapi = new UTApi(); // ✅ correct

export async function createPost(
  content: string,
  images?: string[] | string
) {
  try {
    const userId = await getDbUserId();

    if (!userId) return;

    // Normalize images to an array (support legacy single-string callers)
    let imagesArr: string[] | undefined = undefined;
    if (images) {
      if (Array.isArray(images)) imagesArr = images.slice(0, 3); // cap to 3
      else imagesArr = [images];
    }

    const post = await prisma.post.create({
      data: {
        content,
        // keep `image` populated for backwards compatibility (first image)
        image: imagesArr && imagesArr.length > 0 ? imagesArr[0] : null,
        images: imagesArr,
        authorId: userId,
      },
    });

    revalidatePath("/"); // purge the cache for the home page
    return { success: true, post };
  } catch (error) {
    console.error("Failed to create post:", error);
    return { success: false, error: "Failed to create post" };
  }
}

export async function getPosts() {
  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            username: true,
            clerkId: true,
            updatedAt: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                image: true,
                name: true,
                clerkId: true,
                updatedAt: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        likes: {
          select: {
            userId: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    // Attach clerkImageUrl for authors and comment authors
    const postsWithClerkImages = await Promise.all(
      posts.map(async (post) => {
        let authorClerkImageUrl = post.author.image;
        if (post.author.clerkId) {
          try {
            const clerkUser = await clerkClient.users.getUser(
              post.author.clerkId
            );
            authorClerkImageUrl = clerkUser.imageUrl || post.author.image;
          } catch {}
        }
        const commentsWithClerkImages = await Promise.all(
          (post.comments || []).map(async (comment) => {
            let commentAuthorClerkImageUrl = comment.author.image;
            if (comment.author.clerkId) {
              try {
                const clerkUser = await clerkClient.users.getUser(
                  comment.author.clerkId
                );
                commentAuthorClerkImageUrl =
                  clerkUser.imageUrl || comment.author.image;
              } catch {}
            }
            return {
              ...comment,
              author: {
                ...comment.author,
                clerkImageUrl: commentAuthorClerkImageUrl,
              },
            };
          })
        );
        return {
          ...post,
          author: {
            ...post.author,
            clerkImageUrl: authorClerkImageUrl,
          },
          comments: commentsWithClerkImages,
        };
      })
    );

    return postsWithClerkImages;
  } catch (error) {
    console.log("Error in getPosts", error);
    throw new Error("Failed to fetch posts");
  }
}

export async function toggleLike(postId: string) {
  try {
    const userId = await getDbUserId();
    if (!userId) return;

    // check if like exists
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) throw new Error("Post not found");

    if (existingLike) {
      // unlike
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
    } else {
      // like and create notification (only if liking someone else's post)
      await prisma.$transaction([
        prisma.like.create({
          data: {
            userId,
            postId,
          },
        }),
        ...(post.authorId !== userId
          ? [
              prisma.notification.create({
                data: {
                  type: "LIKE",
                  userId: post.authorId, // recipient (post author)
                  creatorId: userId, // person who liked
                  postId,
                },
              }),
            ]
          : []),
      ]);
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to toggle like:", error);
    return { success: false, error: "Failed to toggle like" };
  }
}

export async function createComment(postId: string, content: string) {
  try {
    const userId = await getDbUserId();

    if (!userId) return;
    if (!content) throw new Error("Content is required");

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) throw new Error("Post not found");

    // Create comment and notification in a transaction
    const [comment] = await prisma.$transaction(async (tx) => {
      // Create comment first
      const newComment = await tx.comment.create({
        data: {
          content,
          authorId: userId,
          postId,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              image: true,
              name: true,
              clerkId: true,
            },
          },
        },
      });

      // Create notification if commenting on someone else's post
      if (post.authorId !== userId) {
        await tx.notification.create({
          data: {
            type: "COMMENT",
            userId: post.authorId,
            creatorId: userId,
            postId,
            commentId: newComment.id,
          },
        });
      }

      return [newComment];
    });

    // Attach clerkImageUrl for comment author
    let commentAuthorClerkImageUrl = comment.author.image;
    if (comment.author.clerkId) {
      try {
        const clerkUser = await clerkClient.users.getUser(
          comment.author.clerkId
        );
        commentAuthorClerkImageUrl = clerkUser.imageUrl || comment.author.image;
      } catch {}
    }
    const commentWithClerkImage = {
      ...comment,
      author: {
        ...comment.author,
        clerkImageUrl: commentAuthorClerkImageUrl,
      },
    };

    revalidatePath(`/`);
    return { success: true, comment: commentWithClerkImage };
  } catch (error) {
    console.error("Failed to create comment:", error);
    return { success: false, error: "Failed to create comment" };
  }
}

export async function deletePost(postId: string) {
  try {
    const userId = await getDbUserId();

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) throw new Error("Post not found");
    if (post.authorId !== userId)
      throw new Error("Unauthorized - no delete permission");

    // 1. Find the post and get the image URL
    const postToDelete = await prisma.post.findUnique({
      where: { id: postId },
    });
    if (!postToDelete) throw new Error("Post not found");

    // 2. If the post has images, delete them from UploadThing. If not,
    // fallback to the legacy `image` field for backwards compatibility.
    if (postToDelete.images && postToDelete.images.length > 0) {
      for (const url of postToDelete.images) {
        const match = url.match(/\/f\/([^/?]+)/);
        const fileKey = match ? match[1] : null;
        if (fileKey) {
          try {
            await utapi.deleteFiles(fileKey);
          } catch (e) {
            console.error("Failed to delete file from uploadthing:", e);
          }
        }
      }
    } else if (postToDelete.image) {
      // fallback to single image field
      const match = postToDelete.image.match(/\/f\/([^/?]+)/);
      const fileKey = match ? match[1] : null;
      if (fileKey) {
        await utapi.deleteFiles(fileKey);
      }
    }

    // 3. Delete the post from your database
    await prisma.post.delete({ where: { id: postId } });

    revalidatePath("/"); // purge the cache
    return { success: true };
  } catch (error) {
    console.error("Failed to delete post:", error);
    return { success: false, error: "Failed to delete post" };
  }
}
