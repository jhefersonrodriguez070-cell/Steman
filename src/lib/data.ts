
export type Product = {
  id: string;
  name: string;
  description: string;
  invoicePrice: number;
  price: number;
  stock: number;
  category: string;
  location: string;
  imageUrl: string;
  aiHint: string;
  createdAt: string;
  purchaseLink?: string;
};

export const initialProducts: Product[] = [
  { id: 'prod-001', name: 'Pantalla iPhone 13', description: 'Pantalla de reemplazo OLED para iPhone 13', invoicePrice: 60.00, price: 95.99, stock: 25, category: 'Pantallas', location: 'Estante A-1', imageUrl: 'https://picsum.photos/400/300', aiHint: 'phone screen', createdAt: '2024-07-01' },
  { id: 'prod-002', name: 'Batería Samsung S21', description: 'Batería de Li-Ion de 4000mAh para Samsung Galaxy S21', invoicePrice: 25.00, price: 45.50, stock: 40, category: 'Baterías', location: 'Estante B-3', imageUrl: 'https://picsum.photos/400/300', aiHint: 'phone battery', createdAt: '2024-07-01' },
  { id: 'prod-003', name: 'Cámara Trasera Pixel 6', description: 'Módulo de cámara trasera principal para Google Pixel 6', invoicePrice: 50.00, price: 79.75, stock: 18, category: 'Cámaras', location: 'Cajón C-5', imageUrl: 'https://picsum.photos/400/300', aiHint: 'phone camera', createdAt: '2024-07-01' },
  { id: 'prod-004', name: 'Puerto de Carga USB-C', description: 'Puerto de carga genérico USB-C para varios modelos', invoicePrice: 5.00, price: 12.99, stock: 85, category: 'Componentes', location: 'Cajón D-1', imageUrl: 'https://picsum.photos/400/300', aiHint: 'charging port', createdAt: '2024-07-01' },
];

export type RepairTicket = {
  id: string;
  customer: string;
  device: string;
  technician: string;
  status: 'Pendiente' | 'En Progreso' | 'Completado' | 'Cancelado' | 'En Revisión' | 'En cola de espera' | 'En reparación' | 'Entregado';
  createdAt: string; // ISO date string
  departureDate?: string; // ISO date string for when it was delivered
  issue: string;
  color: string;
  repairCost: number;
  location: string;
  paymentStatus: 'PAGADO' | 'PENDIENTE' | 'GARANTIA' | 'ABONADO' | 'ARISTY';
  depositAmount?: number;
  warrantyCost?: number;
};

export const initialRepairTickets: RepairTicket[] = [
  { id: '58291', customer: 'Ana Torres', device: 'iPhone 13 Pro', color: 'Plata', technician: 'Carlos Ruiz', status: 'Completado', createdAt: '2024-07-15T10:30:00.000Z', issue: 'Pantalla', repairCost: 120.50, location: 'CAJA 001', paymentStatus: 'PAGADO' },
  { id: '58292', customer: 'Luis Jiménez', device: 'Samsung Galaxy S22', color: 'Negro', technician: 'Maria Solis', status: 'En Progreso', createdAt: '2024-07-18T11:00:00.000Z', issue: 'Batería, Puerto de Carga', repairCost: 85.00, location: 'CAJA DE DESARME 002', paymentStatus: 'ABONADO', depositAmount: 40.00 },
  { id: '58293', customer: 'Sofia Castro', device: 'Google Pixel 7', color: 'Blanco', technician: 'Carlos Ruiz', status: 'En Revisión', createdAt: '2024-06-20T14:00:00.000Z', issue: 'No Enciende', repairCost: 50.00, location: 'CAJA DE DESARME 003', paymentStatus: 'PENDIENTE' },
  { id: '58294', customer: 'Pedro Vargas', device: 'Xiaomi Redmi Note 11', color: 'Azul (primario)', technician: 'Sin Asignar', status: 'Pendiente', createdAt: '2024-06-21T16:45:00.000Z', issue: 'Pantalla', repairCost: 75.75, location: 'NO UBICADO', paymentStatus: 'PENDIENTE' },
  { id: '58295', customer: 'Elena Mendoza', device: 'iPhone X', color: 'Gris', technician: 'Maria Solis', status: 'En Progreso', createdAt: '2024-05-21T09:00:00.000Z', issue: 'Cámara Trasera', repairCost: 65.00, location: 'CAJA DE DESARME 001', paymentStatus: 'PAGADO' },
  { id: '58296', customer: 'Jorge Diaz', device: 'Motorola G Power', color: 'Negro', technician: 'Carlos Ruiz', status: 'Completado', createdAt: '2024-05-12T18:00:00.000Z', issue: 'Botones, Altavoz Principal', repairCost: 45.99, location: 'ENTREGADO', paymentStatus: 'GARANTIA', warrantyCost: 20.00 },
];


export const salesData = [
    { month: "Enero", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Febrero", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Marzo", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Abril", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Mayo", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Junio", total: Math.floor(Math.random() * 5000) + 1000 },
];

export const initialSalesReport = `Informe de Ventas de Repuestos - Primer Semestre 2024

Resumen General:
Las ventas totales de repuestos para el primer semestre alcanzaron los $22,850. Se observó una demanda muy alta en pantallas y baterías, que constituyen el núcleo del negocio. El margen de beneficio promedio se mantuvo estable en un 40%.

Análisis por Categoría:
- **Pantallas y Baterías:** Estas dos categorías dominaron las ventas, representando el 65% de los ingresos totales. Los modelos para iPhone y Samsung son los más solicitados.
- **Componentes Menores:** La categoría de puertos de carga, flex y cámaras contribuyó con un 20% de las ventas. Son reparaciones rápidas y de alta rotación.
- **Herramientas e Insumos:** Representaron un 15% de las ventas. Hubo un notable aumento en la venta de kits para reparaciones caseras.

Observaciones Clave:
- La oferta de "Instalación de Batería en 1 Hora" durante marzo impulsó las ventas de esa categoría.
- Se necesita diversificar el stock de pantallas para modelos de gama media, como Xiaomi y Motorola.
- El ticket de venta promedio fue de $85.
`;

export const commonFailures = [
  { id: 'Pantalla', label: 'Pantalla' },
  { id: 'Touch', label: 'Touch' },
  { id: 'Cámara Frontal', label: 'Cámara Frontal' },
  { id: 'Cámara Trasera', label: 'Cámara Trasera' },
  { id: 'Altavoz Principal', label: 'Altavoz Principal' },
  { id: 'Altavoz Secundario', label: 'Altavoz Secundario' },
  { id: 'Puerto de Carga', label: 'Puerto de Carga' },
  { id: 'Falla de Carga', label: 'Falla de Carga' },
  { id: 'Batería', label: 'Batería' },
  { id: 'No Enciende', label: 'No Enciende' },
  { id: 'Botones', label: 'Botones' },
  { id: 'Carcasas', label: 'Carcasas' },
  { id: 'Sensores', label: 'Sensores' },
  { id: 'Reinicios Constantes', label: 'Reinicios Constantes' },
  { id: 'Mojado o Golpeado', label: 'Mojado o Golpeado' },
];

export const phoneBrands = [
  'Samsung', 'LG', 'Xiaomi', 'Tecno', 'Apple', 'Motorola', 'OnePlus', 'Realme', 'Oppo', 'Vivo', 'ZTE', 'Kalley', 'Corn', 'Infinix'
];

export const phoneColors = [
    'Negro', 'Gris', 'Plata', 'Blanco', 'Azul marino', 'Azul (primario)', 
    'Celeste / Azul claro', 'Turquesa', 'Verde oscuro', 'Verde', 'Verde menta', 
    'Rojo (primario)', 'Burdeos / Vino', 'Rosa', 'Rosa dorado', 'Morado / Púrpura', 
    'Lavanda / Lila', 'Amarillo (primario)', 'Naranja', 'Dorado', 'Champagne', 
    'Cobre', 'Bronce / Marrón', 'Titanio / Grafito', 'Beige', 'Transparente / Traslúcido'
];

export const repairStatuses = ['En cola de espera', 'En Revisión', 'En reparación', 'Completado', 'Cancelado', 'Entregado'];

export const paymentStatuses = ['PAGADO', 'PENDIENTE', 'GARANTIA', 'ABONADO', 'ARISTY'];

export const deviceLocations = [
    'NO UBICADO',
    'CAJA DE DESARME 001',
    'CAJA DE DESARME 002',
    'CAJA DE DESARME 003',
    'CAJA DE DESARME 004',
    'CAJA DE DESARME 005',
    'CAJA DE DESARME 006',
    'CAJA DE DESARME 007',
    'CAJA DE DESARME 008',
    'CAJA DE DESARME 009',
    'CAJA DE DESARME 010',
    'CAJA DE DESARME 011',
    'CAJA DE DESARME 012',
    'CAJA DE DESARME 013',
    'CAJA DE DESARME 014',
    'CAJA DE DESARME 015',
    'CAJA DE DESARME 016',
    'CAJA DE DESARME 017',
    'ENTREGADO'
];

export const finishedDeviceLocations = [
    'CAJA 001', 'CAJA 002', 'CAJA 003', 'CAJA 004', 'CAJA 005',
    'CAJA 006', 'CAJA 007', 'CAJA 008', 'CAJA 009', 'CAJA 010',
    'CAJA 011', 'CAJA 012', 'CAJA 013', 'CAJA 014', 'CAJA 015',
    'CAJA 016', 'CAJA 017', 'CAJA 018', 'CAJA 019', 'CAJA 020'
];

export const initialTechnicians = [
    'Carlos Ruiz',
    'Maria Solis',
    'Sin Asignar'
];

export const productCategories = [
    'Pantallas', 'Baterías', 'Pulsadores', 'Botones', 'Flex principal', 'Flex de botones', 'Puerto de Carga', 'Componentes', 'Cámaras', 'Herramientas', 'Insumos'
];

    

    