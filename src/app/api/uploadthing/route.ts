// Dynamically import uploadthing at request-time to avoid requiring the
// library during build-time (prevents build-time module resolution errors).
export const GET = async (req: Request) => {
  const [{ createRouteHandler }, { ourFileRouter }] = await Promise.all([
    import("uploadthing/next"),
    import("./core"),
  ]);

  const { GET: handler } = createRouteHandler({ router: ourFileRouter });
  return handler(req as any);
};

export const POST = async (req: Request) => {
  const [{ createRouteHandler }, { ourFileRouter }] = await Promise.all([
    import("uploadthing/next"),
    import("./core"),
  ]);

  const { POST: handler } = createRouteHandler({ router: ourFileRouter });
  return handler(req as any);
};
