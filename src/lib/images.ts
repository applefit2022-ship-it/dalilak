// Category imagery (Pexels). People shown have Egyptian/Arab features;
// other categories use Egyptian scenes or objects without people.
const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const CATEGORY_IMAGES: Record<string, string> = {
  civil: px(30849757),
  travel: px(33217375),
  military: px(35923251),
  taxes: px(8962447),
  utilities: px(12274476),
  vehicles: px(36876672),
  realestate: px(20634390),
  education: px(30775340),
  health: px(38250860),
  business: px(8154236),
  police: px(36491384),
  courts: px(32260212),
  telecom: px(33277635),
  local: px(35387548),
  expat: px(8911838),
  'banking-payments': px(6016962),
  'shopping-delivery': px(16955622),
  transport: px(35549747),
  'jobs-freelance': px(8993748),
  'youth-sports': px(31160114),
};

export const HERO_IMAGES = {
  main: px(35387548),
  family: px(8911822),
  sports: px(31160114),
  payment: px(5973378),
};

export function categoryImage(slug?: string): string {
  return (slug && CATEGORY_IMAGES[slug]) || HERO_IMAGES.main;
}
