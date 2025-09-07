export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  aiHint: string;
};

export const products: Product[] = [
  { id: 'prod-001', name: 'Filtro de Aceite', description: 'Filtro de aceite para motor 2.0L', price: 15.99, stock: 45, category: 'Filtros', imageUrl: 'https://picsum.photos/400/300', aiHint: 'car filter' },
  { id: 'prod-002', name: 'Pastillas de Freno', description: 'Juego de pastillas de freno delanteras de cerámica', price: 45.50, stock: 22, category: 'Frenos', imageUrl: 'https://picsum.photos/400/300', aiHint: 'brake pads' },
  { id: 'prod-003', name: 'Bujía de Iridio', description: 'Bujía de alto rendimiento para mayor eficiencia', price: 9.75, stock: 150, category: 'Motor', imageUrl: 'https://picsum.photos/400/300', aiHint: 'spark plug' },
  { id: 'prod-004', name: 'Amortiguador Delantero', description: 'Amortiguador de gas para suspensión delantera', price: 89.99, stock: 15, category: 'Suspensión', imageUrl: 'https://picsum.photos/400/300', aiHint: 'shock absorber' },
  { id: 'prod-005', name: 'Batería 12V 650CCA', description: 'Batería de arranque para todo clima', price: 120.00, stock: 8, category: 'Eléctrico', imageUrl: 'https://picsum.photos/400/300', aiHint: 'car battery' },
  { id: 'prod-006', name: 'Aceite Sintético 5W-30', description: 'Galón de aceite de motor sintético', price: 35.25, stock: 30, category: 'Fluidos', imageUrl: 'https://picsum.photos/400/300', aiHint: 'motor oil' },
  { id: 'prod-007', name: 'Neumático 205/55R16', description: 'Neumático para toda estación de alto rendimiento', price: 95.00, stock: 18, category: 'Neumáticos', imageUrl: 'https://picsum.photos/400/300', aiHint: 'car tire' },
  { id: 'prod-008', name: 'Correa de Distribución', description: 'Kit de correa de distribución y bomba de agua', price: 155.00, stock: 5, category: 'Motor', imageUrl: 'https://picsum.photos/400/300', aiHint: 'timing belt' },
];

export type RepairTicket = {
  id: string;
  customer: string;
  vehicle: string;
  technician: string;
  status: 'Pendiente' | 'En Progreso' | 'Completado' | 'Cancelado';
  createdAt: string;
  service: string;
};

export const repairTickets: RepairTicket[] = [
  { id: 'T-58291', customer: 'Ana Torres', vehicle: 'Toyota Corolla 2018', technician: 'Carlos Ruiz', status: 'Completado', createdAt: '2024-07-15', service: 'Cambio de aceite y filtros' },
  { id: 'T-58292', customer: 'Luis Jiménez', vehicle: 'Ford F-150 2020', technician: 'Maria Solis', status: 'En Progreso', createdAt: '2024-07-18', service: 'Reemplazo de pastillas de freno' },
  { id: 'T-58293', customer: 'Sofia Castro', vehicle: 'Honda Civic 2019', technician: 'Carlos Ruiz', status: 'Pendiente', createdAt: '2024-07-20', service: 'Diagnóstico de motor' },
  { id: 'T-58294', customer: 'Pedro Vargas', vehicle: 'Nissan Sentra 2015', technician: 'Sin Asignar', status: 'Pendiente', createdAt: '2024-07-21', service: 'Revisión de suspensión' },
  { id: 'T-58295', customer: 'Elena Mendoza', vehicle: 'Chevrolet Equinox 2021', technician: 'Maria Solis', status: 'En Progreso', createdAt: '2024-07-21', service: 'Alineación y balanceo' },
  { id: 'T-58296', customer: 'Jorge Diaz', vehicle: 'Hyundai Elantra 2022', technician: 'Carlos Ruiz', status: 'Completado', createdAt: '2024-07-12', service: 'Servicio de mantenimiento 30,000km' },
];

export const salesData = [
    { month: "Enero", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Febrero", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Marzo", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Abril", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Mayo", total: Math.floor(Math.random() * 5000) + 1000 },
    { month: "Junio", total: Math.floor(Math.random() * 5000) + 1000 },
];

export const initialSalesReport = `Informe de Ventas - Primer Semestre 2024

Resumen General:
Las ventas totales para el primer semestre alcanzaron los $18,550. Se observó un crecimiento constante en los primeros cuatro meses, con un ligero descenso en mayo y una recuperación en junio. El margen de beneficio promedio se mantuvo en un saludable 35%.

Análisis por Categoría:
- **Frenos y Fluidos:** Estas categorías fueron las de mayor rendimiento, representando el 45% de las ventas totales. La demanda de pastillas de freno y aceite sintético fue particularmente alta.
- **Motor:** La categoría de motor mostró un rendimiento estable, contribuyendo con un 25% de las ventas. Las bujías de iridio fueron el producto más vendido en esta categoría.
- **Suspensión y Eléctrico:** Representaron un 20% de las ventas. Se notó un aumento en la venta de baterías en los meses más fríos.
- **Neumáticos:** La venta de neumáticos fue modesta, representando el 10% restante.

Observaciones Clave:
- La promoción del "Mes del Freno" en abril impulsó significativamente las ventas de esa categoría.
- Se necesita una estrategia para aumentar la rotación de inventario en la categoría de neumáticos.
- El ticket de venta promedio fue de $125.
`;
