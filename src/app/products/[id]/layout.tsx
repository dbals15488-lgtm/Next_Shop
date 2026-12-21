import type { Metadata } from "next";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Props {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const snap = await getDoc(doc(db, "products", id));
    if (!snap.exists()) {
      return { title: "상품을 찾을 수 없습니다" };
    }

    const product = snap.data();
    const name = product.name as string;
    const price = (product.price as number).toLocaleString();
    const description = `${name} - ${price}원 | NextShop에서 만나보세요.`;

    return {
      title: name,
      description,
      openGraph: {
        title: `${name} | NextShop`,
        description,
        type: "website",
        images: product.thumbnail ? [{ url: product.thumbnail as string }] : [],
      },
    };
  } catch {
    return { title: "상품 상세" };
  }
}

export default function ProductDetailLayout({ children }: Props) {
  return children;
}
