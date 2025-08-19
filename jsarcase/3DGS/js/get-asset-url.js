export async function getAssetFileURL(assetFile) {
  try {
    const response = await fetch("/jsarcase/3DGS/assets.json");
    const assetsInfo = await response.json();
    let url = assetsInfo[assetFile].url;
    return url;
  } catch (error) {
    console.error("Failed to load asset file URL:", error);
    return null;
  }
}
