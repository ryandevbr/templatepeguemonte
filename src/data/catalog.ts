import arcoOrganico from "@/assets/arco-organico.jpg";
import kitRoseGold from "@/assets/kit-adulto-rose-gold.jpg";
import kitBoho from "@/assets/kit-boho-terracota.jpg";
import kitChaRevelacao from "@/assets/kit-cha-revelacao-ursinhos.jpg";
import kitJardim from "@/assets/kit-jardim-encantado.jpg";
import kitSafari from "@/assets/kit-safari-baby.jpg";
import mesaCavalete from "@/assets/mesa-cavalete-boleiras.jpg";
import trioCilindros from "@/assets/trio-cilindros-painel.jpg";
import trioMesasCubo from "@/assets/trio-mesas-cubo.jpg";

export type ListingType = "rental" | "sale" | "both";

export type CategoryId =
  | "kits"
  | "paineis"
  | "infantil"
  | "adulto"
  | "cha-revelacao"
  | "avulsas";

export interface Product {
  id: string;
  name: string;
  sku: string;
  /** Categoria principal. */
  category: CategoryId;
  /** Usado como estilo/tema do kit. */
  material: string;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  listing_type: ListingType;
  rental_price: number;
  rental_period: string;
  image_url: string;
  /** Resumo curto do que acompanha. */
  description: string;
  /** Lista de itens inclusos. */
  characteristics: string[];
  /** Opções de montagem/kit. Vazio quando não há variação. */
  sizes: string[];
  active: boolean;
  featured: boolean;
  in_stock: boolean;
  /** Extra opcional: categorias adicionais em que o item também aparece. */
  tags?: CategoryId[];
  /** Extra opcional: medidas aproximadas. */
  dimensions?: string;
}

export const categoryFilters = [
  { id: "todos", label: "Todos" },
  { id: "kits", label: "Kits Pegue e Monte" },
  { id: "paineis", label: "Painéis & Cilindros" },
  { id: "infantil", label: "Infantil" },
  { id: "adulto", label: "Adulto & Minimalista" },
  { id: "cha-revelacao", label: "Chá Revelação" },
  { id: "avulsas", label: "Peças Avulsas" },
  { id: "promocoes", label: "Promoções" },
] as const;

export const sortOptions = [
  { id: "destaques", label: "Destaques" },
  { id: "menor-valor", label: "Menor valor" },
  { id: "maior-valor", label: "Maior valor" },
] as const;

export const products: Product[] = [
  {
    id: "kit-safari-baby",
    name: "Kit Safari Baby",
    sku: "KIT-SAF-001",
    category: "kits",
    tags: ["infantil"],
    material: "Safari",
    price: 189.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 189.9,
    rental_period: "por evento",
    image_url: kitSafari,
    description: "1 Painel redondo 1,5m + Trio de cilindros + Capas + Pelúcias safari",
    characteristics: [
      "1 Painel redondo 1,5m com capa de folhagens",
      "3 Cilindros P/M/G com capas verde, bege e branca",
      "3 Boleiras",
      "2 Pelúcias (girafa e leão)",
      "1 Tapete redondo de fibra",
    ],
    sizes: ["Kit P (Mesa + Painel)", "Kit Completo"],
    dimensions: "Painel 1,5m de diâmetro • Cilindros de 40, 60 e 80cm de altura",
    active: true,
    featured: true,
    in_stock: true,
  },
  {
    id: "kit-boho-terracota",
    name: "Kit Minimalista Boho Terracota",
    sku: "KIT-BOH-002",
    category: "kits",
    tags: ["adulto"],
    material: "Boho",
    price: 169.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 169.9,
    rental_period: "por evento",
    image_url: kitBoho,
    description: "1 Painel arco terracota + Trio de cilindros + Vasos com capim dos pampas",
    characteristics: [
      "1 Painel arco romano 2m com capa terracota",
      "3 Cilindros P/M/G em terracota, areia e off-white",
      "1 Boleira de madeira",
      "2 Vasos de cerâmica",
      "Arranjos de capim dos pampas",
    ],
    sizes: ["Kit P (Mesa + Painel)", "Kit Completo"],
    dimensions: "Painel 2m x 1m • Cilindros de 40, 60 e 80cm de altura",
    active: true,
    featured: true,
    in_stock: true,
  },
  {
    id: "kit-jardim-encantado",
    name: "Kit Jardim Encantado",
    sku: "KIT-JAR-003",
    category: "kits",
    tags: ["infantil"],
    material: "Jardim",
    price: 219.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 219.9,
    rental_period: "por evento",
    image_url: kitJardim,
    description: "1 Painel floral 1,5m + Mesa provençal + Cilindros + Borboletas e arranjos",
    characteristics: [
      "1 Painel redondo 1,5m com capa floral",
      "1 Mesa provençal branca",
      "3 Cilindros com capas rosa e verde sálvia",
      "5 Boleiras",
      "2 Arranjos florais permanentes",
      "Kit de borboletas decorativas",
    ],
    sizes: ["Kit P (Mesa + Painel)", "Kit Completo"],
    dimensions: "Painel 1,5m de diâmetro • Mesa 1,10m x 45cm",
    active: true,
    featured: false,
    in_stock: true,
  },
  {
    id: "kit-cha-revelacao-ursinhos",
    name: "Kit Chá Revelação Ursinhos",
    sku: "KIT-CHA-004",
    category: "cha-revelacao",
    tags: ["kits", "infantil"],
    material: "Ursinhos",
    price: 179.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 179.9,
    rental_period: "por evento",
    image_url: kitChaRevelacao,
    description: "1 Painel redondo 1,5m + Trio de cilindros rosa, azul e bege + Ursinhos",
    characteristics: [
      "1 Painel redondo 1,5m com capa bege",
      "3 Cilindros P/M/G com capas rosa, azul e bege",
      "3 Boleiras brancas",
      "2 Ursinhos de pelúcia",
      "2 Vasos com arranjos",
    ],
    sizes: ["Kit P (Mesa + Painel)", "Kit Completo"],
    dimensions: "Painel 1,5m de diâmetro • Cilindros de 40, 60 e 80cm de altura",
    active: true,
    featured: true,
    in_stock: true,
  },
  {
    id: "trio-cilindros-painel",
    name: "Trio de Cilindros + Painel Redondo",
    sku: "PNL-TRI-005",
    category: "paineis",
    material: "Cilindros",
    price: 149.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 149.9,
    rental_period: "por evento",
    image_url: trioCilindros,
    description: "1 Painel redondo 1,5m + Trio de cilindros + Capas",
    characteristics: [
      "1 Painel redondo 1,5m desmontável",
      "3 Cilindros P/M/G",
      "Capas lisas na cor à sua escolha (consultar cores)",
    ],
    sizes: ["Capas brancas", "Capas off-white", "Capas terracota"],
    dimensions: "Painel 1,5m de diâmetro • Cilindros de 40, 60 e 80cm de altura",
    active: true,
    featured: false,
    in_stock: true,
  },
  {
    id: "kit-adulto-rose-gold",
    name: "Kit Adulto Rose Gold",
    sku: "KIT-ROS-006",
    category: "adulto",
    tags: ["kits"],
    material: "Rose Gold",
    price: 229.9,
    sale_price: 189.9,
    is_on_sale: true,
    listing_type: "rental",
    rental_price: 229.9,
    rental_period: "por evento",
    image_url: kitRoseGold,
    description: "1 Painel de paetê rose gold + Trio de cilindros + Boleiras e castiçais",
    characteristics: [
      "1 Painel redondo 1,5m com capa de paetê rose gold",
      "3 Cilindros (2 brancos e 1 rose gold)",
      "3 Boleiras metálicas rose gold",
      "6 Castiçais com cúpula de vidro",
    ],
    sizes: ["Kit P (Mesa + Painel)", "Kit Completo"],
    dimensions: "Painel 1,5m de diâmetro • Cilindros de 40, 60 e 80cm de altura",
    active: true,
    featured: false,
    in_stock: true,
  },
  {
    id: "mesa-cavalete-boleiras",
    name: "Mesa Cavalete + Boleiras",
    sku: "AVU-MES-007",
    category: "avulsas",
    material: "Rústico",
    price: 89.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 89.9,
    rental_period: "por evento",
    image_url: mesaCavalete,
    description: "1 Mesa cavalete de madeira 1,60m + 3 Boleiras brancas + Trilho de linho",
    characteristics: [
      "1 Tampo de madeira pinus 1,60m",
      "2 Cavaletes dobráveis",
      "3 Boleiras de cerâmica P/M/G",
      "1 Trilho de mesa em linho",
    ],
    sizes: [],
    dimensions: "Mesa 1,60m x 70cm • 78cm de altura",
    active: true,
    featured: false,
    in_stock: true,
  },
  {
    id: "arco-organico-desmontavel",
    name: "Arco Orgânico Desmontável",
    sku: "AVU-ARC-008",
    category: "avulsas",
    tags: ["paineis"],
    material: "Arco",
    price: 79.9,
    sale_price: 64.9,
    is_on_sale: true,
    listing_type: "rental",
    rental_price: 79.9,
    rental_period: "por evento",
    image_url: arcoOrganico,
    description: "1 Arco orgânico dourado desmontável em 4 partes + Bases de apoio",
    characteristics: [
      "1 Estrutura de arco orgânico em 4 partes",
      "2 Bases de apoio",
      "1 Bolsa de transporte",
      "Balões e flores não inclusos",
    ],
    sizes: ["Dourado", "Branco"],
    dimensions: "2,10m de altura x 1,60m de largura",
    active: true,
    featured: false,
    in_stock: true,
  },
  {
    id: "trio-mesas-cubo",
    name: "Trio de Mesas Cubo Brancas",
    sku: "AVU-CUB-009",
    category: "avulsas",
    tags: ["adulto"],
    material: "Minimalista",
    price: 69.9,
    sale_price: null,
    is_on_sale: false,
    listing_type: "rental",
    rental_price: 69.9,
    rental_period: "por evento",
    image_url: trioMesasCubo,
    description: "3 Mesas cubo de metal com tampo branco nos tamanhos P, M e G",
    characteristics: ["1 Mesa cubo P", "1 Mesa cubo M", "1 Mesa cubo G", "Tampos removíveis"],
    sizes: [],
    dimensions: "Alturas de 50, 70 e 90cm • Tampos de 40cm x 40cm",
    active: true,
    featured: false,
    in_stock: true,
  },
];
