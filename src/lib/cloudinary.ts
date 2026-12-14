export const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ddfuc0ktg";

export function cloudinaryCourseUrl(publicId: string): string {
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_900/${publicId}`;
}

export const SEEDED_COURSE_COVERS: Record<string, string> = {
  // Desk with green-tabbed folder, forest green notebook & coffee cup
  "workplace essentials": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_zrlwnu"),
  // Brushed steel security key fob & dark green glass shield
  "cybersecurity fundamentals": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_1_khjczq"),
  // Stepped wood & green blocks ascending beside potted plant
  "leading with empathy": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_2_rwxdyk"),
  // Overhead flat-lay of two desktop microphones, open notebook & curved wood dividers
  "effective communication": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_3_jw1rix"),
  // Sleek laptop on oak desk displaying abstract green layout blocks
  "digital productivity": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_4_nkzyfx"),
  // Interlocking warm wood & translucent green glass puzzle pieces
  "diversity & inclusion": cloudinaryCourseUrl("Gemini_Generated_Image_eunxsteunxsteunx_5_fhfd8y"),
};

export function getSeededCourseCover(title: string): string | null {
  return SEEDED_COURSE_COVERS[title.trim().toLowerCase()] || null;
}
