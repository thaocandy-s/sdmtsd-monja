export type CleanupDependencies = {
  storagePath: string;
  remove: (storagePath: string) => Promise<void>;
  deleteMedia: () => Promise<void>;
  enqueueRetry: (error: unknown) => Promise<void>;
};

export async function performMediaCleanup(dependencies: CleanupDependencies) {
  try {
    await dependencies.remove(dependencies.storagePath);
    await dependencies.deleteMedia();
    return { deleted: true, pending: false };
  } catch (error) {
    await dependencies.enqueueRetry(error);
    return { deleted: false, pending: true };
  }
}
