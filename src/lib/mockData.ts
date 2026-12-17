import type { Product } from "@/types";

export const mockProducts: Product[] = [
  {
    id: "1",
    name: "오버핏 니트 가디건",
    price: 45000,
    description: "부드러운 울 혼방 소재의 오버핏 니트 가디건입니다.",
    category: "아우터",
    images: ["/images/product1.jpg"],
    thumbnail: "/images/product1.jpg",
    options: [
      {
        id: "opt1",
        name: "블랙",
        subOptions: [
          { id: "sub1", name: "S", stock: 10, price: 0 },
          { id: "sub2", name: "M", stock: 5, price: 0 },
          { id: "sub3", name: "L", stock: 0, price: 0 },
        ],
      },
      {
        id: "opt2",
        name: "화이트",
        subOptions: [
          { id: "sub4", name: "S", stock: 8, price: 0 },
          { id: "sub5", name: "M", stock: 12, price: 0 },
          { id: "sub6", name: "L", stock: 3, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-01",
    updatedAt: "2026-12-01",
  },
  {
    id: "2",
    name: "슬림핏 데님 팬츠",
    price: 38000,
    description: "깔끔한 핏의 슬림 데님 팬츠입니다.",
    category: "하의",
    images: ["/images/product2.jpg"],
    thumbnail: "/images/product2.jpg",
    options: [
      {
        id: "opt3",
        name: "인디고",
        subOptions: [
          { id: "sub7", name: "28", stock: 7, price: 0 },
          { id: "sub8", name: "30", stock: 15, price: 0 },
          { id: "sub9", name: "32", stock: 4, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-01",
    updatedAt: "2026-12-01",
  },
  {
    id: "3",
    name: "베이직 라운드 티셔츠",
    price: 15000,
    description: "매일 입기 좋은 베이직 라운드넥 티셔츠.",
    category: "상의",
    images: ["/images/product3.jpg"],
    thumbnail: "/images/product3.jpg",
    options: [
      {
        id: "opt4",
        name: "블랙",
        subOptions: [
          { id: "sub10", name: "S", stock: 20, price: 0 },
          { id: "sub11", name: "M", stock: 20, price: 0 },
          { id: "sub12", name: "L", stock: 20, price: 0 },
        ],
      },
      {
        id: "opt5",
        name: "화이트",
        subOptions: [
          { id: "sub13", name: "S", stock: 0, price: 0 },
          { id: "sub14", name: "M", stock: 0, price: 0 },
          { id: "sub15", name: "L", stock: 0, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-02",
    updatedAt: "2026-12-02",
  },
  {
    id: "4",
    name: "캐시미어 머플러",
    price: 32000,
    description: "따뜻하고 부드러운 캐시미어 머플러.",
    category: "액세서리",
    images: ["/images/product4.jpg"],
    thumbnail: "/images/product4.jpg",
    options: [
      {
        id: "opt6",
        name: "베이지",
        subOptions: [
          { id: "sub16", name: "FREE", stock: 25, price: 0 },
        ],
      },
      {
        id: "opt7",
        name: "그레이",
        subOptions: [
          { id: "sub17", name: "FREE", stock: 10, price: 0 },
        ],
      },
      {
        id: "opt8",
        name: "네이비",
        subOptions: [
          { id: "sub18", name: "FREE", stock: 0, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-03",
    updatedAt: "2026-12-03",
  },
  {
    id: "5",
    name: "레더 토트백",
    price: 68000,
    description: "고급 인조가죽 소재의 레더 토트백.",
    category: "가방",
    images: ["/images/product5.jpg"],
    thumbnail: "/images/product5.jpg",
    options: [
      {
        id: "opt9",
        name: "블랙",
        subOptions: [
          { id: "sub19", name: "FREE", stock: 5, price: 0 },
        ],
      },
      {
        id: "opt10",
        name: "브라운",
        subOptions: [
          { id: "sub20", name: "FREE", stock: 8, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-03",
    updatedAt: "2026-12-03",
  },
  {
    id: "6",
    name: "플리스 집업 자켓",
    price: 52000,
    description: "보온성 좋은 플리스 소재 집업 자켓.",
    category: "아우터",
    images: ["/images/product6.jpg"],
    thumbnail: "/images/product6.jpg",
    options: [
      {
        id: "opt11",
        name: "크림",
        subOptions: [
          { id: "sub21", name: "M", stock: 6, price: 0 },
          { id: "sub22", name: "L", stock: 9, price: 0 },
          { id: "sub23", name: "XL", stock: 3, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-04",
    updatedAt: "2026-12-04",
  },
  {
    id: "7",
    name: "와이드 슬랙스",
    price: 42000,
    description: "편안한 핏의 와이드 슬랙스.",
    category: "하의",
    images: ["/images/product7.jpg"],
    thumbnail: "/images/product7.jpg",
    options: [
      {
        id: "opt12",
        name: "블랙",
        subOptions: [
          { id: "sub24", name: "S", stock: 10, price: 0 },
          { id: "sub25", name: "M", stock: 12, price: 0 },
          { id: "sub26", name: "L", stock: 7, price: 0 },
        ],
      },
      {
        id: "opt13",
        name: "차콜",
        subOptions: [
          { id: "sub27", name: "S", stock: 5, price: 0 },
          { id: "sub28", name: "M", stock: 8, price: 0 },
          { id: "sub29", name: "L", stock: 3, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-05",
    updatedAt: "2026-12-05",
  },
  {
    id: "8",
    name: "크루넥 맨투맨",
    price: 28000,
    description: "데일리로 입기 좋은 크루넥 맨투맨.",
    category: "상의",
    images: ["/images/product8.jpg"],
    thumbnail: "/images/product8.jpg",
    options: [
      {
        id: "opt14",
        name: "그레이",
        subOptions: [
          { id: "sub30", name: "M", stock: 15, price: 0 },
          { id: "sub31", name: "L", stock: 10, price: 0 },
          { id: "sub32", name: "XL", stock: 6, price: 0 },
        ],
      },
      {
        id: "opt15",
        name: "블랙",
        subOptions: [
          { id: "sub33", name: "M", stock: 20, price: 0 },
          { id: "sub34", name: "L", stock: 15, price: 0 },
          { id: "sub35", name: "XL", stock: 8, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-06",
    updatedAt: "2026-12-06",
  },
  {
    id: "9",
    name: "빈티지 워싱 데님 자켓",
    price: 72000,
    description: "빈티지 감성의 워싱 데님 자켓. 인기 폭발로 현재 품절입니다.",
    category: "아우터",
    images: ["/images/product9.jpg"],
    thumbnail: "/images/product9.jpg",
    options: [
      {
        id: "opt16",
        name: "라이트블루",
        subOptions: [
          { id: "sub36", name: "S", stock: 0, price: 0 },
          { id: "sub37", name: "M", stock: 0, price: 0 },
          { id: "sub38", name: "L", stock: 0, price: 0 },
        ],
      },
      {
        id: "opt17",
        name: "다크블루",
        subOptions: [
          { id: "sub39", name: "S", stock: 0, price: 0 },
          { id: "sub40", name: "M", stock: 0, price: 0 },
          { id: "sub41", name: "L", stock: 0, price: 0 },
        ],
      },
    ],
    createdAt: "2026-12-07",
    updatedAt: "2026-12-07",
  },
];

export const categories = ["전체", "상의", "하의", "아우터", "액세서리", "가방"];
