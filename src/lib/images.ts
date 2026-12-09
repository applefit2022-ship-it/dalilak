// Category imagery (Pexels). People shown have Egyptian/Arab features;
// other categories use Egyptian scenes or objects without people.
const px = (id: number, width = 600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

export const CATEGORY_IMAGES: Record<string, string> = {
  civil: px(6153611),
  travel: px(33217375),
  military: px(35923251),
  taxes: px(8962447),
  utilities: px(12274476),
  vehicles: px(36876672),
  realestate: px(20634390),
  education: px(8303320),
  health: px(32160037),
  business: px(8154236),
  police: px(36491384),
  courts: px(32260212),
  telecom: px(33277635),
  local: px(35387548),
  expat: px(8911838),
  'banking-payments': px(6016962),
  'shopping-delivery': px(16955622),
  transport: px(35549747),
  'jobs-freelance': px(8154451),
  'youth-sports': px(31160114),
};

export const HERO_IMAGES = {
  main: px(29678689, 1000),
  family: px(27520671),
  sports: px(19875973),
  payment: px(5973378),
};

export function categoryImage(slug?: string): string {
  return (slug && CATEGORY_IMAGES[slug]) || HERO_IMAGES.main;
}
