// Category imagery (Pexels). One recognisable photo per category so the
// homepage, category cards and service rows feel visual, not text-only.
const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const CATEGORY_IMAGES: Record<string, string> = {
  civil: px(8152735),
  travel: px(4922356),
  military: px(10843038),
  taxes: px(7111591),
  utilities: px(12274476),
  vehicles: px(4320781),
  realestate: px(8292791),
  education: px(8197511),
  health: px(8376291),
  business: px(8422729),
  police: px(955394),
  courts: px(6077189),
  telecom: px(6140934),
  local: px(29678689),
  expat: px(1260993),
  'banking-payments': px(4199524),
  'shopping-delivery': px(6169668),
  transport: px(16266045),
  'jobs-freelance': px(7643786),
  'youth-sports': px(8941577),
};

export const HERO_IMAGES = {
  main: px(29678689),
  family: px(7117620),
  sports: px(8941577),
  payment: px(4199524),
};

export function categoryImage(slug?: string): string {
  return (slug && CATEGORY_IMAGES[slug]) || HERO_IMAGES.main;
}
