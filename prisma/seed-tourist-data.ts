import type { PrismaClient } from "@prisma/client";

export async function seedAsakusaTourismData(prisma: PrismaClient) {
  const tourCategories = [
    { name: "神社・仏閣", slug: "temples-shrines", sortOrder: 1 },
    { name: "ショッピング・お土産", slug: "shopping", sortOrder: 2 },
    { name: "エンターテインメント", slug: "entertainment", sortOrder: 3 },
    { name: "自然・公園", slug: "nature-parks", sortOrder: 4 },
  ];

  for (const cat of tourCategories) {
    await prisma.tourCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
  }

  // Tourist guide sample content around the restaurant's Asakusa address.
  // Keep a four-photo gallery on every place so the public detail page has
  // useful image navigation as soon as the seed is run.
  const asakusaPhotos = {
    nakamise:
      "https://images.unsplash.com/photo-1748878665627-c540dd2a80cb?auto=format&fit=crop&fm=jpg&q=85&w=1600",
    nakamiseAlt:
      "https://images.unsplash.com/photo-1565168946836-56a516a1b6c9?auto=format&fit=crop&fm=jpg&q=85&w=1600",
    kaminarimon:
      "https://visitjapanwithme.com/wp-content/uploads/2025/08/%E6%B5%85%E8%8D%89%E5%AF%BA-1024x683.webp",
    sensoJi:
      "https://kiatravels.com/wp-content/uploads/2023/05/SENSOJI-ASAKUSA-KANNON-TEMPLEi-scaled.jpg",
    hanayashiki:
      "https://rstatic.enjoytokyo.jp/assets/images/article/d3/1870/1611118.png?1719884164=&p=t&w=1800",
    sumidaSpring: "https://images.unsplash.com/photo-1614932750312-440cdfc45fea?fm=jpg&q=85&w=1600",
    sumidaPark:
      "https://images.gmanews.tv/webpics/2025/04/Sumida_Park_in_Tokyo_Japan_Courtesy_Tokyo_Convention_and_Visitors_Bureau_via_Embassy_of_Japan_in_PH_20250402_2025_04_02_11_05_26.jpg",
    riverWalk:
      "https://stat.ameba.jp/user_images/20250503/00/suddendeafness/d6/ab/j/o1080081015583849961.jpg",
    riverView: "https://machinagi.com/_astro/asakusa-to-skytree-walk.CgvSiqrZ_1bWFy0.webp",
    riverCherry: "https://photo.paine0602.com/2023/03/sumida-river-walk-2.jpg",
    shrine: "https://pds.exblog.jp/pds/1/201702/04/42/b0212342_08573359.jpg",
    kappabashiShop: "https://photos.smugmug.com/photos/i-X5WjxLX/0/9a623ef1/L/i-X5WjxLX-L.jpg",
    kappabashiArcade:
      "https://4.bp.blogspot.com/-U1szp7A3vYs/VVyuM2upt6I/AAAAAAAAAYc/elgh8tDiQgM/s1600/IMG_3840.JPG",
    kappabashiLiveJapan:
      "https://rimage.gnst.jp/livejapan.com/public/article/detail/a/00/01/a0001775/img/en/a0001775_parts_5a4ec5ab80e29.jpg?q=80",
    kappabashiDisplay:
      "https://www.japankuru.com/gld-kanri/data/uploads/2025/09/0923CAE0-09FC-442B-A420-E051CD1A8A7C-2.jpg",
    aquariumNight:
      "https://images.microcms-assets.io/assets/218fe239b5e04e63b5e1c6e743e86224/6ea6cb6a55324125af234344d04b2dac/night01-1.jpg",
    aquariumPenguins:
      "https://d1uzk9o9cg136f.cloudfront.net/f/16783489/rc/2025/07/11/a833fe89b80f80559a0af2874b1945998e486f90.jpg",
    aquariumFeeding:
      "https://cdn-ak.f.st-hatena.com/images/fotolife/i/ikuo_october/20250425/20250425080734.jpg",
    aquariumBlue: "https://kids-static.rurubu.jp/uploads/2022/03/12144921/88544_10R_penguin.jpg",
  };

  const asakusaPlaces = [
    {
      categorySlug: "temples-shrines",
      name: "浅草寺",
      slug: "sensoji-temple",
      description:
        "628年創建と伝わる東京最古の寺院。雷門や宝蔵門、五重塔、仲見世を巡りながら、浅草の歴史と下町のにぎわいを楽しめます。",
      address: "東京都台東区浅草2丁目3-1",
      latitude: 35.7148,
      longitude: 139.7967,
      websiteUrl: "https://www.senso-ji.jp/",
      sortOrder: 1,
      photos: [
        asakusaPhotos.sensoJi,
        asakusaPhotos.kaminarimon,
        asakusaPhotos.nakamise,
        asakusaPhotos.nakamiseAlt,
      ],
    },
    {
      categorySlug: "temples-shrines",
      name: "雷門（風雷神門）",
      slug: "kaminarimon-gate",
      description:
        "浅草寺の総門として知られる浅草のシンボル。大提灯と風神・雷神像が迎える門前は、浅草散策の定番撮影スポットです。",
      address: "東京都台東区浅草1丁目2-1",
      latitude: 35.7117,
      longitude: 139.7967,
      sortOrder: 2,
      photos: [
        asakusaPhotos.kaminarimon,
        asakusaPhotos.sensoJi,
        asakusaPhotos.nakamise,
        asakusaPhotos.nakamiseAlt,
      ],
    },
    {
      categorySlug: "shopping",
      name: "仲見世商店街",
      slug: "nakamise-shopping-street",
      description:
        "雷門から浅草寺へ続く歴史ある商店街。人形焼や揚げまんじゅうなどの食べ歩き、和雑貨や土産探しを楽しめます。",
      address: "東京都台東区浅草1丁目",
      latitude: 35.7119,
      longitude: 139.7964,
      sortOrder: 3,
      photos: [
        asakusaPhotos.nakamise,
        asakusaPhotos.nakamiseAlt,
        asakusaPhotos.kaminarimon,
        asakusaPhotos.sensoJi,
      ],
    },
    {
      categorySlug: "temples-shrines",
      name: "浅草神社",
      slug: "asakusa-shrine",
      description:
        "浅草寺に隣接する由緒ある神社。三社祭の舞台として親しまれ、静かな境内では江戸の面影を感じられます。",
      address: "東京都台東区浅草2丁目3-1",
      latitude: 35.7151,
      longitude: 139.7976,
      websiteUrl: "https://www.asakusajinja.jp/",
      sortOrder: 4,
      photos: [
        asakusaPhotos.shrine,
        asakusaPhotos.sensoJi,
        asakusaPhotos.kaminarimon,
        asakusaPhotos.sumidaSpring,
      ],
    },
    {
      categorySlug: "entertainment",
      name: "浅草花やしき",
      slug: "asakusa-hanayashiki",
      description:
        "1853年開園の、日本最古といわれる遊園地。レトロな乗り物や園内の小さな路地に、昔ながらの浅草らしさが残ります。",
      address: "東京都台東区浅草2丁目28-1",
      latitude: 35.7158,
      longitude: 139.7945,
      websiteUrl: "https://www.hanayashiki.net/",
      sortOrder: 5,
      photos: [
        asakusaPhotos.hanayashiki,
        asakusaPhotos.nakamise,
        asakusaPhotos.sensoJi,
        asakusaPhotos.sumidaSpring,
      ],
    },
    {
      categorySlug: "shopping",
      name: "かっぱ橋道具街",
      slug: "kappabashi-kitchen-street",
      description:
        "調理道具や食器、食品サンプルの専門店が並ぶ商店街。料理好きはもちろん、ユニークな東京土産を探す散歩にもおすすめです。",
      address: "東京都台東区松が谷・西浅草周辺",
      latitude: 35.7137,
      longitude: 139.7893,
      websiteUrl: "https://www.kappabashi.or.jp/",
      sortOrder: 6,
      photos: [
        asakusaPhotos.kappabashiShop,
        asakusaPhotos.kappabashiArcade,
        asakusaPhotos.kappabashiLiveJapan,
        asakusaPhotos.kappabashiDisplay,
      ],
    },
    {
      categorySlug: "nature-parks",
      name: "隅田公園",
      slug: "sumida-park",
      description:
        "隅田川沿いに広がる公園。春の桜並木や川辺の散歩道から、東京スカイツリーを望む景色を楽しめます。",
      address: "東京都台東区花川戸1丁目・東京都墨田区向島1丁目",
      latitude: 35.7129,
      longitude: 139.8013,
      websiteUrl: "https://sumidapark.jp/",
      sortOrder: 7,
      photos: [
        asakusaPhotos.sumidaPark,
        asakusaPhotos.sumidaSpring,
        asakusaPhotos.riverCherry,
        asakusaPhotos.riverView,
      ],
    },
    {
      categorySlug: "nature-parks",
      name: "すみだリバーウォーク",
      slug: "sumida-river-walk",
      description:
        "浅草と東京スカイツリータウンを結ぶ歩行者専用橋。隅田川や行き交う船を眺めながら、川を渡る短い散策を楽しめます。",
      address: "東京都台東区花川戸1丁目～東京都墨田区向島1丁目",
      latitude: 35.7115,
      longitude: 139.8018,
      websiteUrl: "https://www.tobu.co.jp/sumida_riverwalk/",
      sortOrder: 8,
      photos: [
        asakusaPhotos.riverWalk,
        asakusaPhotos.riverView,
        asakusaPhotos.riverCherry,
        asakusaPhotos.sumidaPark,
      ],
    },
    {
      categorySlug: "entertainment",
      name: "東京スカイツリー",
      slug: "tokyo-skytree",
      description:
        "展望台から東京の街並みを一望できるランドマーク。商業施設の東京ソラマチや隅田水族館とあわせて一日楽しめます。",
      address: "東京都墨田区押上1丁目1-2",
      latitude: 35.7101,
      longitude: 139.8107,
      websiteUrl: "https://www.tokyo-skytree.jp/",
      sortOrder: 9,
      photos: [
        asakusaPhotos.sumidaSpring,
        asakusaPhotos.sumidaPark,
        asakusaPhotos.riverView,
        asakusaPhotos.riverWalk,
      ],
    },
    {
      categorySlug: "entertainment",
      name: "すみだ水族館",
      slug: "sumida-aquarium",
      description:
        "東京スカイツリータウン内にある都市型水族館。ペンギンやクラゲの展示を、屋内でゆっくり楽しめます。",
      address: "東京都墨田区押上1丁目1-2 東京スカイツリータウン・ソラマチ5～6階",
      latitude: 35.7103,
      longitude: 139.8109,
      websiteUrl: "https://www.sumida-aquarium.com/",
      sortOrder: 10,
      photos: [
        asakusaPhotos.aquariumNight,
        asakusaPhotos.aquariumPenguins,
        asakusaPhotos.aquariumFeeding,
        asakusaPhotos.aquariumBlue,
      ],
    },
  ];

  for (const place of asakusaPlaces) {
    const { categorySlug, photos, ...data } = place;
    const imageUrl = photos[0];
    await prisma.tourPlace.upsert({
      where: { slug: data.slug },
      update: {
        ...data,
        imageUrl,
        images: photos,
        googleMapUrl: `https://www.google.com/maps/search/?api=1&query=${data.latitude},${data.longitude}`,
        category: { connect: { slug: categorySlug } },
      },
      create: {
        ...data,
        imageUrl,
        images: photos,
        googleMapUrl: `https://www.google.com/maps/search/?api=1&query=${data.latitude},${data.longitude}`,
        category: { connect: { slug: categorySlug } },
      },
    });
  }
}
