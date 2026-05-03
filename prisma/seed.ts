// prisma/seed.ts — Données de test OUTRENOIR
import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Initialisation du seed OUTRENOIR...\n');

  // ── Nettoyage ─────────────────────────────────────────────
  await prisma.adminLog.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.size.deleteMany();
  await prisma.color.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  // ── Tailles ───────────────────────────────────────────────
  const sizes = await Promise.all([
    prisma.size.create({ data: { name: 'XXS', label: 'XXS', order: 0 } }),
    prisma.size.create({ data: { name: 'XS', label: 'XS', order: 1 } }),
    prisma.size.create({ data: { name: 'S', label: 'S', order: 2 } }),
    prisma.size.create({ data: { name: 'M', label: 'M', order: 3 } }),
    prisma.size.create({ data: { name: 'L', label: 'L', order: 4 } }),
    prisma.size.create({ data: { name: 'XL', label: 'XL', order: 5 } }),
    prisma.size.create({ data: { name: 'XXL', label: 'XXL', order: 6 } }),
    prisma.size.create({ data: { name: '36', label: '36', order: 7 } }),
    prisma.size.create({ data: { name: '37', label: '37', order: 8 } }),
    prisma.size.create({ data: { name: '38', label: '38', order: 9 } }),
    prisma.size.create({ data: { name: '39', label: '39', order: 10 } }),
    prisma.size.create({ data: { name: '40', label: '40', order: 11 } }),
    prisma.size.create({ data: { name: '41', label: '41', order: 12 } }),
    prisma.size.create({ data: { name: '42', label: '42', order: 13 } }),
  ]);

  const sizeMap: Record<string, string> = {};
  sizes.forEach(s => { sizeMap[s.name] = s.id; });
  console.log('✓ Tailles créées');

  // ── Couleurs ──────────────────────────────────────────────
  const colors = await Promise.all([
    prisma.color.create({ data: { name: 'noir', label: 'Noir', hex: '#0A0A0A' } }),
    prisma.color.create({ data: { name: 'blanc', label: 'Blanc', hex: '#FAFAF8' } }),
    prisma.color.create({ data: { name: 'gris-anthracite', label: 'Gris Anthracite', hex: '#2A2A2A' } }),
    prisma.color.create({ data: { name: 'ivoire', label: 'Ivoire', hex: '#F5F0E8' } }),
    prisma.color.create({ data: { name: 'caramel', label: 'Caramel', hex: '#C4956A' } }),
    prisma.color.create({ data: { name: 'bordeaux', label: 'Bordeaux', hex: '#5C1A1A' } }),
    prisma.color.create({ data: { name: 'champagne', label: 'Champagne', hex: '#E8D5A3' } }),
    prisma.color.create({ data: { name: 'marine', label: 'Marine', hex: '#1B2A4A' } }),
    prisma.color.create({ data: { name: 'kaki', label: 'Kaki', hex: '#4A4A2A' } }),
    prisma.color.create({ data: { name: 'cognac', label: 'Cognac', hex: '#8B4513' } }),
  ]);

  const colorMap: Record<string, string> = {};
  colors.forEach(c => { colorMap[c.name] = c.id; });
  console.log('✓ Couleurs créées');

  // ── Catégories ────────────────────────────────────────────
  const catManteaux = await prisma.category.create({
    data: { name: 'Manteaux', slug: 'manteaux', description: 'Manteaux et vestes de luxe', image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800' },
  });
  const catChemises = await prisma.category.create({
    data: { name: 'Chemises', slug: 'chemises', description: 'Chemises et tops élégants', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800' },
  });
  const catPantalons = await prisma.category.create({
    data: { name: 'Pantalons', slug: 'pantalons', description: 'Pantalons premium et tailleurs', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800' },
  });
  const catRobes = await prisma.category.create({
    data: { name: 'Robes', slug: 'robes', description: 'Robes de soirée et de jour', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800' },
  });
  const catAccessoires = await prisma.category.create({
    data: { name: 'Accessoires', slug: 'accessoires', description: 'Sacs, ceintures et accessoires', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800' },
  });
  const catChaussures = await prisma.category.create({
    data: { name: 'Chaussures', slug: 'chaussures', description: 'Chaussures artisanales de luxe', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800' },
  });
  console.log('✓ Catégories créées');

  // ── Collections ───────────────────────────────────────────
  const colAH = await prisma.collection.create({
    data: {
      name: 'Automne / Hiver',
      slug: 'automne-hiver',
      description: 'La collection phare de la saison froide. Matières nobles, coupes architecturales, profondeur chromatique.',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200',
      season: 'AH',
      year: 2024,
    },
  });
  const colSignature = await prisma.collection.create({
    data: {
      name: 'Signature',
      slug: 'signature',
      description: 'Les pièces emblématiques OUTRENOIR. Des silhouettes intemporelles qui transcendent les saisons.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200',
      season: 'Permanente',
      year: 2024,
    },
  });
  const colLimited = await prisma.collection.create({
    data: {
      name: 'Édition Limitée',
      slug: 'edition-limitee',
      description: 'Pièces exclusives en tirage limité. Pour ceux qui refusent l\'ordinaire.',
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200',
      season: 'Limitée',
      year: 2024,
    },
  });
  console.log('✓ Collections créées');

  // ── Utilisateurs ──────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('Password123!', 12);
  const hashedAdminPass = await bcrypt.hash('Admin@Outrenoir2024!', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@outrenoir.com',
      name: 'Admin OUTRENOIR',
      firstName: 'Admin',
      lastName: 'OUTRENOIR',
      password: hashedAdminPass,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });

  const user1 = await prisma.user.create({
    data: {
      email: 'sophie.martin@email.com',
      name: 'Sophie Martin',
      firstName: 'Sophie',
      lastName: 'Martin',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
      phone: '+33 6 12 34 56 78',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'alexandre.dupont@email.com',
      name: 'Alexandre Dupont',
      firstName: 'Alexandre',
      lastName: 'Dupont',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
      phone: '+33 6 98 76 54 32',
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'claire.lebrun@email.com',
      name: 'Claire Lebrun',
      firstName: 'Claire',
      lastName: 'Lebrun',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
    },
  });
  console.log('✓ Utilisateurs créés');

  // ── Adresses ──────────────────────────────────────────────
  const addr1 = await prisma.address.create({
    data: {
      userId: user1.id,
      firstName: 'Sophie',
      lastName: 'Martin',
      address1: '24 Rue du Faubourg Saint-Honoré',
      city: 'Paris',
      zipCode: '75008',
      country: 'FR',
      isDefault: true,
    },
  });

  const addr2 = await prisma.address.create({
    data: {
      userId: user2.id,
      firstName: 'Alexandre',
      lastName: 'Dupont',
      address1: '8 Place Vendôme',
      city: 'Paris',
      zipCode: '75001',
      country: 'FR',
      isDefault: true,
    },
  });

  // ── Produits ──────────────────────────────────────────────
  const productsData = [
    {
      name: 'Manteau Obsidienne',
      slug: 'manteau-obsidienne',
      description: 'Un manteau d\'une élégance absolue, taillé dans une laine double-face italienne d\'une douceur exceptionnelle. Sa silhouette épurée révèle une architecture rigoureuse qui s\'adapte à toutes les morphologies.',
      shortDesc: 'Manteau en laine double-face italienne, coupe oversize architecturale.',
      price: 890,
      comparePrice: 1200,
      sku: 'OUT-MAN-001',
      material: '100% Laine vierge italienne',
      care: 'Nettoyage à sec uniquement',
      isFeatured: true,
      isNew: false,
      categoryId: catManteaux.id,
      collectionId: colAH.id,
      tags: ['manteau', 'laine', 'oversize', 'luxe'],
      images: [
        { url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90', alt: 'Manteau Obsidienne — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=90', alt: 'Manteau Obsidienne — vue dos', position: 1 },
        { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=90', alt: 'Manteau Obsidienne — détail', position: 2 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-MAN-001-XS-N', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-MAN-001-S-N', qty: 5 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-MAN-001-M-N', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-MAN-001-L-N', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-001-S-I', qty: 3 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-001-M-I', qty: 2 },
      ],
    },
    {
      name: 'Manteau Cendres',
      slug: 'manteau-cendres',
      description: 'Manteau mi-long en cachemire mélangé, teinture gris cendre exclusive. Un vêtement qui capture l\'essence même du minimalisme de luxe contemporain.',
      shortDesc: 'Manteau mi-long en cachemire mélangé, gris cendre exclusif.',
      price: 1290,
      comparePrice: null,
      sku: 'OUT-MAN-002',
      material: '70% Cachemire, 30% Laine',
      care: 'Nettoyage à sec uniquement',
      isFeatured: true,
      isNew: true,
      categoryId: catManteaux.id,
      collectionId: colSignature.id,
      tags: ['manteau', 'cachemire', 'signature'],
      images: [
        { url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=90', alt: 'Manteau Cendres — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90', alt: 'Manteau Cendres — détail textile', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-002-XS-G', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-002-S-G', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-002-M-G', qty: 3 },
        { sizeId: sizeMap['L'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-002-L-G', qty: 1 },
      ],
    },
    {
      name: 'Chemise Ombre',
      slug: 'chemise-ombre',
      description: 'Chemise en soie naturelle avec un col asymétrique signature. Le tombé parfait de la soie révèle la féminité de la silhouette avec une subtilité caractéristique de la maison.',
      shortDesc: 'Chemise en soie naturelle, col asymétrique signature OUTRENOIR.',
      price: 340,
      comparePrice: null,
      sku: 'OUT-CHE-001',
      material: '100% Soie naturelle',
      care: 'Lavage main froid ou nettoyage à sec',
      isFeatured: true,
      isNew: true,
      categoryId: catChemises.id,
      collectionId: colAH.id,
      tags: ['chemise', 'soie', 'elegante'],
      images: [
        { url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=90', alt: 'Chemise Ombre — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1581044777550-4cfa30f0eb39?w=800&q=90', alt: 'Chemise Ombre — détail soie', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-CHE-001-XS-N', qty: 6 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-CHE-001-S-N', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-CHE-001-M-N', qty: 7 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-CHE-001-L-N', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['blanc'], sku: 'OUT-CHE-001-S-B', qty: 5 },
        { sizeId: sizeMap['M'], colorId: colorMap['blanc'], sku: 'OUT-CHE-001-M-B', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['blanc'], sku: 'OUT-CHE-001-L-B', qty: 3 },
      ],
    },
    {
      name: 'Chemise Velours',
      slug: 'chemise-velours',
      description: 'Chemise en velours côtelé fin, coupe structurée avec des fronces aux épaules. La texture velours crée un jeu de lumière sophistiqué sur la silhouette.',
      shortDesc: 'Chemise en velours côtelé fin, fronces aux épaules.',
      price: 280,
      comparePrice: 380,
      sku: 'OUT-CHE-002',
      material: '95% Coton, 5% Élasthanne',
      care: 'Lavage machine 30°C',
      isFeatured: false,
      isNew: false,
      categoryId: catChemises.id,
      collectionId: colAH.id,
      tags: ['chemise', 'velours', 'structured'],
      images: [
        { url: 'https://images.unsplash.com/photo-1581044777550-4cfa30f0eb39?w=800&q=90', alt: 'Chemise Velours — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['bordeaux'], sku: 'OUT-CHE-002-XS-BX', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['bordeaux'], sku: 'OUT-CHE-002-S-BX', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['bordeaux'], sku: 'OUT-CHE-002-M-BX', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['bordeaux'], sku: 'OUT-CHE-002-L-BX', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-CHE-002-S-N', qty: 7 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-CHE-002-M-N', qty: 6 },
      ],
    },
    {
      name: 'Pantalon Onyx',
      slug: 'pantalon-onyx',
      description: 'Pantalon à taille haute en crêpe de laine noir. La coupe palazzo crée une fluidité du mouvement exceptionnelle. Un classique intemporel de la garde-robe OUTRENOIR.',
      shortDesc: 'Pantalon palazzo taille haute en crêpe de laine.',
      price: 420,
      comparePrice: null,
      sku: 'OUT-PAN-001',
      material: '100% Laine crêpe',
      care: 'Nettoyage à sec recommandé',
      isFeatured: true,
      isNew: false,
      categoryId: catPantalons.id,
      collectionId: colSignature.id,
      tags: ['pantalon', 'palazzo', 'laine', 'signature'],
      images: [
        { url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=90', alt: 'Pantalon Onyx — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b0f5e?w=800&q=90', alt: 'Pantalon Onyx — coupe', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-PAN-001-XS-N', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-PAN-001-S-N', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-PAN-001-M-N', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-PAN-001-L-N', qty: 3 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'OUT-PAN-001-XL-N', qty: 2 },
      ],
    },
    {
      name: 'Pantalon Graphite',
      slug: 'pantalon-graphite',
      description: 'Pantalon droit en gabardine italienne, plis marqués sur le devant. La taille mi-haute et la coupe rectiligne confèrent une allure d\'une élégance sobre et puissante.',
      shortDesc: 'Pantalon droit en gabardine italienne, plis marqués.',
      price: 380,
      comparePrice: null,
      sku: 'OUT-PAN-002',
      material: '98% Laine, 2% Élasthanne',
      care: 'Nettoyage à sec',
      isFeatured: false,
      isNew: true,
      categoryId: catPantalons.id,
      collectionId: colAH.id,
      tags: ['pantalon', 'droit', 'tailleur'],
      images: [
        { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b0f5e?w=800&q=90', alt: 'Pantalon Graphite — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['gris-anthracite'], sku: 'OUT-PAN-002-XS-G', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['gris-anthracite'], sku: 'OUT-PAN-002-S-G', qty: 7 },
        { sizeId: sizeMap['M'], colorId: colorMap['gris-anthracite'], sku: 'OUT-PAN-002-M-G', qty: 6 },
        { sizeId: sizeMap['L'], colorId: colorMap['gris-anthracite'], sku: 'OUT-PAN-002-L-G', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['marine'], sku: 'OUT-PAN-002-S-MA', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['marine'], sku: 'OUT-PAN-002-M-MA', qty: 3 },
      ],
    },
    {
      name: 'Robe Nuit Profonde',
      slug: 'robe-nuit-profonde',
      description: 'Robe longue à encolure drapée en jersey de soie noir. L\'asymétrie subtile de l\'ourlet et le drapé précis de l\'encolure créent une ligne d\'une beauté troublante et envoûtante.',
      shortDesc: 'Robe longue drapée en jersey de soie, encolure asymétrique.',
      price: 780,
      comparePrice: null,
      sku: 'OUT-ROB-001',
      material: '100% Soie',
      care: 'Nettoyage à sec uniquement',
      isFeatured: true,
      isNew: false,
      categoryId: catRobes.id,
      collectionId: colSignature.id,
      tags: ['robe', 'soie', 'longue', 'signature', 'soiree'],
      images: [
        { url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=90', alt: 'Robe Nuit Profonde — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90', alt: 'Robe Nuit Profonde — vue dos', position: 1 },
        { url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=90', alt: 'Robe Nuit Profonde — détail drapé', position: 2 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-ROB-001-XS-N', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-ROB-001-S-N', qty: 3 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-ROB-001-M-N', qty: 3 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-ROB-001-L-N', qty: 2 },
      ],
    },
    {
      name: 'Robe Crépuscule',
      slug: 'robe-crepuscule',
      description: 'Robe mi-longue en crêpe de Chine avec une découpe dos profonde. Sa coupe fourreau révèle une silhouette avec une sensualité contenue et raffinée.',
      shortDesc: 'Robe fourreau mi-longue en crêpe de Chine, dos nu.',
      price: 620,
      comparePrice: 820,
      sku: 'OUT-ROB-002',
      material: '100% Crêpe de Chine (viscose)',
      care: 'Lavage main ou nettoyage à sec',
      isFeatured: false,
      isNew: true,
      categoryId: catRobes.id,
      collectionId: colLimited.id,
      tags: ['robe', 'fourreau', 'dos-nu', 'edition-limitee'],
      images: [
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90', alt: 'Robe Crépuscule — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=90', alt: 'Robe Crépuscule — vue dos', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['champagne'], sku: 'OUT-ROB-002-XS-CH', qty: 1 },
        { sizeId: sizeMap['S'], colorId: colorMap['champagne'], sku: 'OUT-ROB-002-S-CH', qty: 2 },
        { sizeId: sizeMap['M'], colorId: colorMap['champagne'], sku: 'OUT-ROB-002-M-CH', qty: 2 },
        { sizeId: sizeMap['L'], colorId: colorMap['champagne'], sku: 'OUT-ROB-002-L-CH', qty: 1 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-ROB-002-S-N', qty: 2 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-ROB-002-M-N', qty: 2 },
      ],
    },
    {
      name: 'Robe Abysses',
      slug: 'robe-abysses',
      description: 'Robe longue à manches longues en maille fine noire. L\'effet second-peau révèle la silhouette avec une intensité magnétique. Une pièce signature de la collection.',
      shortDesc: 'Robe longue maille fine, manches longues, effet second-peau.',
      price: 540,
      comparePrice: null,
      sku: 'OUT-ROB-003',
      material: '80% Viscose, 20% Polyamide',
      care: 'Lavage machine 30°C à plat',
      isFeatured: true,
      isNew: true,
      categoryId: catRobes.id,
      collectionId: colAH.id,
      tags: ['robe', 'maille', 'longue', 'AH'],
      images: [
        { url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=90', alt: 'Robe Abysses — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-ROB-003-XS-N', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-ROB-003-S-N', qty: 5 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-ROB-003-M-N', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-ROB-003-L-N', qty: 2 },
      ],
    },
    {
      name: 'Sac Minuit',
      slug: 'sac-minuit',
      description: 'Sac à main en cuir grainé noir de veau. La silhouette épurée cache une organisation intérieure pensée pour le quotidien. Fermoir magnétique doré discret, bandoulière amovible.',
      shortDesc: 'Sac en cuir veau grainé noir, fermoir doré, bandoulière amovible.',
      price: 690,
      comparePrice: null,
      sku: 'OUT-SAC-001',
      material: 'Cuir de veau naturel, Doublure soie',
      care: 'Entretenir avec crème nourrissante cuir',
      isFeatured: true,
      isNew: false,
      categoryId: catAccessoires.id,
      collectionId: colSignature.id,
      tags: ['sac', 'cuir', 'signature', 'accessoire'],
      images: [
        { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=90', alt: 'Sac Minuit — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=90', alt: 'Sac Minuit — intérieur', position: 1 },
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=90', alt: 'Sac Minuit — détail fermoir', position: 2 },
      ],
      variants: [
        { sizeId: null, colorId: colorMap['noir'], sku: 'OUT-SAC-001-N', qty: 8 },
        { sizeId: null, colorId: colorMap['cognac'], sku: 'OUT-SAC-001-CO', qty: 5 },
        { sizeId: null, colorId: colorMap['champagne'], sku: 'OUT-SAC-001-CH', qty: 3 },
      ],
    },
    {
      name: 'Ceinture Silhouette',
      slug: 'ceinture-silhouette',
      description: 'Ceinture large en cuir pleine fleur avec une boucle en métal doré brossé. Portée sur un manteau ou une robe, elle redessine et structure la silhouette avec autorité.',
      shortDesc: 'Ceinture large cuir pleine fleur, boucle dorée brossée.',
      price: 220,
      comparePrice: null,
      sku: 'OUT-ACC-001',
      material: 'Cuir pleine fleur végétal, Métal doré brossé',
      care: 'Éviter l\'humidité. Conserver à plat.',
      isFeatured: false,
      isNew: false,
      categoryId: catAccessoires.id,
      collectionId: colSignature.id,
      tags: ['ceinture', 'cuir', 'accessoire'],
      images: [
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=90', alt: 'Ceinture Silhouette', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-ACC-001-S-N', qty: 10 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-ACC-001-M-N', qty: 10 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-ACC-001-L-N', qty: 8 },
        { sizeId: sizeMap['S'], colorId: colorMap['caramel'], sku: 'OUT-ACC-001-S-CA', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['caramel'], sku: 'OUT-ACC-001-M-CA', qty: 6 },
      ],
    },
    {
      name: 'Escarpins Zénith',
      slug: 'escarpins-zenith',
      description: 'Escarpins à talon aiguille de 9 cm en cuir verni noir. L\'embout légèrement pointu et la coupe du contrefort révèlent la courbe du pied avec une précision artisanale.',
      shortDesc: 'Escarpins cuir verni noir, talon aiguille 9 cm, bout pointu.',
      price: 480,
      comparePrice: null,
      sku: 'OUT-CHA-001',
      material: 'Cuir verni premium, semelle cuir',
      care: 'Nettoyer avec chiffon doux. Ranger avec embauchoirs.',
      isFeatured: true,
      isNew: false,
      categoryId: catChaussures.id,
      collectionId: colSignature.id,
      tags: ['chaussures', 'escarpins', 'talon', 'cuir-verni'],
      images: [
        { url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=90', alt: 'Escarpins Zénith — vue latérale', position: 0 },
        { url: 'https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=800&q=90', alt: 'Escarpins Zénith — vue face', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['36'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-36-N', qty: 3 },
        { sizeId: sizeMap['37'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-37-N', qty: 4 },
        { sizeId: sizeMap['38'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-38-N', qty: 5 },
        { sizeId: sizeMap['39'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-39-N', qty: 4 },
        { sizeId: sizeMap['40'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-40-N', qty: 3 },
        { sizeId: sizeMap['41'], colorId: colorMap['noir'], sku: 'OUT-CHA-001-41-N', qty: 2 },
      ],
    },
    {
      name: 'Boots Ténèbre',
      slug: 'boots-tenebres',
      description: 'Bottines en cuir de veau lisse, tige mi-mollet, talon bloc de 5 cm. La fermeture éclair cachée à l\'intérieur préserve la ligne épurée. Une pièce forte de la collection.',
      shortDesc: 'Bottines cuir de veau lisse, tige mi-mollet, talon bloc 5 cm.',
      price: 590,
      comparePrice: 720,
      sku: 'OUT-CHA-002',
      material: 'Cuir de veau, semelle cuir/caoutchouc',
      care: 'Traitement imperméabilisant recommandé. Embauchoirs inclus.',
      isFeatured: true,
      isNew: true,
      categoryId: catChaussures.id,
      collectionId: colAH.id,
      tags: ['chaussures', 'boots', 'bottines', 'AH'],
      images: [
        { url: 'https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=800&q=90', alt: 'Boots Ténèbre — vue latérale', position: 0 },
        { url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=90', alt: 'Boots Ténèbre — détail tige', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['36'], colorId: colorMap['noir'], sku: 'OUT-CHA-002-36-N', qty: 2 },
        { sizeId: sizeMap['37'], colorId: colorMap['noir'], sku: 'OUT-CHA-002-37-N', qty: 3 },
        { sizeId: sizeMap['38'], colorId: colorMap['noir'], sku: 'OUT-CHA-002-38-N', qty: 4 },
        { sizeId: sizeMap['39'], colorId: colorMap['noir'], sku: 'OUT-CHA-002-39-N', qty: 4 },
        { sizeId: sizeMap['40'], colorId: colorMap['noir'], sku: 'OUT-CHA-002-40-N', qty: 3 },
        { sizeId: sizeMap['36'], colorId: colorMap['cognac'], sku: 'OUT-CHA-002-36-CO', qty: 2 },
        { sizeId: sizeMap['37'], colorId: colorMap['cognac'], sku: 'OUT-CHA-002-37-CO', qty: 2 },
        { sizeId: sizeMap['38'], colorId: colorMap['cognac'], sku: 'OUT-CHA-002-38-CO', qty: 3 },
      ],
    },
    {
      name: 'Veste Structure',
      slug: 'veste-structure',
      description: 'Veste tailleur en gabardine de laine avec des épaulettes légèrement marquées. Les boutonnières dorées et les coutures soulignées témoignent d\'un savoir-faire artisanal exceptionnel.',
      shortDesc: 'Veste tailleur gabardine laine, épaulettes marquées, boutons dorés.',
      price: 560,
      comparePrice: null,
      sku: 'OUT-MAN-003',
      material: '100% Laine gabardine',
      care: 'Nettoyage à sec',
      isFeatured: false,
      isNew: false,
      categoryId: catManteaux.id,
      collectionId: colSignature.id,
      tags: ['veste', 'tailleur', 'laine', 'structure'],
      images: [
        { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=90', alt: 'Veste Structure — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-MAN-003-XS-N', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-MAN-003-S-N', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-MAN-003-M-N', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-MAN-003-L-N', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-003-S-I', qty: 3 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-003-M-I', qty: 3 },
      ],
    },
    {
      name: 'Top Sculpture',
      slug: 'top-sculpture',
      description: 'Top sans manches en maille côtelée fine avec découpes géométriques sur les flancs. La construction architecturale transforme ce basique en pièce signature.',
      shortDesc: 'Top maille côtelée fine, découpes géométriques, sans manches.',
      price: 195,
      comparePrice: null,
      sku: 'OUT-CHE-003',
      material: '92% Viscose, 8% Élasthanne',
      care: 'Lavage machine 30°C délicat',
      isFeatured: false,
      isNew: true,
      categoryId: catChemises.id,
      collectionId: colLimited.id,
      tags: ['top', 'maille', 'sculpture', 'edition-limitee'],
      images: [
        { url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=90', alt: 'Top Sculpture — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-CHE-003-XS-N', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-CHE-003-S-N', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-CHE-003-M-N', qty: 7 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-CHE-003-L-N', qty: 4 },
        { sizeId: sizeMap['XS'], colorId: colorMap['blanc'], sku: 'OUT-CHE-003-XS-B', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['blanc'], sku: 'OUT-CHE-003-S-B', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['blanc'], sku: 'OUT-CHE-003-M-B', qty: 5 },
      ],
    },
    {
      name: 'Manteau Fantôme',
      slug: 'manteau-fantome',
      description: 'Manteau long en laine bouclette texturée d\'un blanc immaculé. La silhouette volumineuse et les poches fendues cachées créent une présence saisissante. Édition limitée à 50 pièces.',
      shortDesc: 'Manteau long laine bouclette ivoire, édition limitée 50 pièces.',
      price: 1490,
      comparePrice: null,
      sku: 'OUT-MAN-004',
      material: '90% Laine, 10% Polyamide',
      care: 'Nettoyage à sec uniquement',
      isFeatured: true,
      isNew: true,
      categoryId: catManteaux.id,
      collectionId: colLimited.id,
      tags: ['manteau', 'blanc', 'bouclette', 'edition-limitee', 'luxe'],
      images: [
        { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=90', alt: 'Manteau Fantôme — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90', alt: 'Manteau Fantôme — silhouette', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-004-XS-I', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-004-S-I', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-004-M-I', qty: 3 },
        { sizeId: sizeMap['L'], colorId: colorMap['ivoire'], sku: 'OUT-MAN-004-L-I', qty: 2 },
      ],
    },
    {
      name: 'Pantalon Zéro',
      slug: 'pantalon-zero',
      description: 'Jogger de luxe en jersey épais avec bandes latérales en satin. L\'athleisure réinterprété par OUTRENOIR — confort absolu et allure irréprochable.',
      shortDesc: 'Pantalon jogger jersey épais, bandes satin latérales.',
      price: 295,
      comparePrice: 380,
      sku: 'OUT-PAN-003',
      material: '85% Coton, 15% Polyester',
      care: 'Lavage machine 30°C retourné',
      isFeatured: false,
      isNew: false,
      categoryId: catPantalons.id,
      collectionId: colSignature.id,
      tags: ['pantalon', 'jogger', 'athleisure'],
      images: [
        { url: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=90', alt: 'Pantalon Zéro — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-PAN-003-XS-N', qty: 6 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-PAN-003-S-N', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-PAN-003-M-N', qty: 9 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-PAN-003-L-N', qty: 5 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'OUT-PAN-003-XL-N', qty: 3 },
      ],
    },
    {
      name: 'Robe Veloute',
      slug: 'robe-veloutee',
      description: 'Robe mini en velours stretch bordeaux profond avec découpe dans le dos en V. Une pièce forte pour celles qui assument leur présence.',
      shortDesc: 'Robe mini velours bordeaux, découpe dos en V.',
      price: 390,
      comparePrice: null,
      sku: 'OUT-ROB-004',
      material: '90% Viscose, 10% Élasthanne',
      care: 'Lavage main froid',
      isFeatured: false,
      isNew: true,
      categoryId: catRobes.id,
      collectionId: colAH.id,
      tags: ['robe', 'velours', 'bordeaux', 'mini'],
      images: [
        { url: 'https://images.unsplash.com/photo-1581044777550-4cfa30f0eb39?w=800&q=90', alt: 'Robe Velvétée — vue face', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['bordeaux'], sku: 'OUT-ROB-004-XS-BX', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['bordeaux'], sku: 'OUT-ROB-004-S-BX', qty: 5 },
        { sizeId: sizeMap['M'], colorId: colorMap['bordeaux'], sku: 'OUT-ROB-004-M-BX', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['bordeaux'], sku: 'OUT-ROB-004-L-BX', qty: 2 },
      ],
    },
    {
      name: 'Sac Néant',
      slug: 'sac-neant',
      description: 'Sac fourre-tout en cuir grainé caramel avec poignées torsadées. Spacieux et structuré, il accompagne le quotidien avec une élégance qui transcende les tendances.',
      shortDesc: 'Sac fourre-tout cuir grainé caramel, poignées torsadées.',
      price: 550,
      comparePrice: null,
      sku: 'OUT-SAC-002',
      material: 'Cuir grainé naturel, Doublure coton',
      care: 'Vider entre les utilisations. Ranger bourré de papier de soie.',
      isFeatured: false,
      isNew: false,
      categoryId: catAccessoires.id,
      collectionId: colAH.id,
      tags: ['sac', 'cuir', 'fourre-tout', 'caramel'],
      images: [
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=90', alt: 'Sac Néant — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=90', alt: 'Sac Néant — vue ouvert', position: 1 },
      ],
      variants: [
        { sizeId: null, colorId: colorMap['caramel'], sku: 'OUT-SAC-002-CA', qty: 6 },
        { sizeId: null, colorId: colorMap['noir'], sku: 'OUT-SAC-002-N', qty: 7 },
        { sizeId: null, colorId: colorMap['kaki'], sku: 'OUT-SAC-002-KA', qty: 3 },
      ],
    },
    {
      name: 'Mocassins Obsidian',
      slug: 'mocassins-obsidian',
      description: 'Mocassins en cuir lisse avec mors métallique doré. Une interprétation OUTRENOIR du classique absolu — reconnaissable entre tous, adopté pour toujours.',
      shortDesc: 'Mocassins cuir lisse, mors doré, semelle cuir premium.',
      price: 420,
      comparePrice: null,
      sku: 'OUT-CHA-003',
      material: 'Cuir lisse de veau, semelle cuir',
      care: 'Cirer régulièrement. Ranger avec embauchoirs.',
      isFeatured: false,
      isNew: false,
      categoryId: catChaussures.id,
      collectionId: colSignature.id,
      tags: ['chaussures', 'mocassins', 'cuir'],
      images: [
        { url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=90', alt: 'Mocassins Obsidian — vue latérale', position: 0 },
      ],
      variants: [
        { sizeId: sizeMap['36'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-36-N', qty: 4 },
        { sizeId: sizeMap['37'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-37-N', qty: 5 },
        { sizeId: sizeMap['38'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-38-N', qty: 6 },
        { sizeId: sizeMap['39'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-39-N', qty: 5 },
        { sizeId: sizeMap['40'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-40-N', qty: 4 },
        { sizeId: sizeMap['41'], colorId: colorMap['noir'], sku: 'OUT-CHA-003-41-N', qty: 3 },
        { sizeId: sizeMap['37'], colorId: colorMap['caramel'], sku: 'OUT-CHA-003-37-CA', qty: 3 },
        { sizeId: sizeMap['38'], colorId: colorMap['caramel'], sku: 'OUT-CHA-003-38-CA', qty: 4 },
        { sizeId: sizeMap['39'], colorId: colorMap['caramel'], sku: 'OUT-CHA-003-39-CA', qty: 3 },
      ],
    },
    {
      name: 'Écharpe Fantôme',
      slug: 'echarpe-fantome',
      description: 'Écharpe XXL en cachemire pur filé extra-fin. Le format imposant permet une multitude de portés, de l\'effet châle au plaid de voyage. D\'une douceur sans égale.',
      shortDesc: 'Écharpe XXL cachemire pur, filé extra-fin.',
      price: 310,
      comparePrice: null,
      sku: 'OUT-ACC-002',
      material: '100% Cachemire Grade A',
      care: 'Lavage main froid. Séchage à plat.',
      isFeatured: false,
      isNew: false,
      categoryId: catAccessoires.id,
      collectionId: colAH.id,
      tags: ['echarpe', 'cachemire', 'accessoire', 'AH'],
      images: [
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=90', alt: 'Écharpe Fantôme — détail textile', position: 0 },
      ],
      variants: [
        { sizeId: null, colorId: colorMap['noir'], sku: 'OUT-ACC-002-N', qty: 12 },
        { sizeId: null, colorId: colorMap['ivoire'], sku: 'OUT-ACC-002-I', qty: 10 },
        { sizeId: null, colorId: colorMap['gris-anthracite'], sku: 'OUT-ACC-002-G', qty: 8 },
        { sizeId: null, colorId: colorMap['caramel'], sku: 'OUT-ACC-002-CA', qty: 6 },
      ],
    },
    {
      name: 'Blazer Monolithe',
      slug: 'blazer-monolithe',
      description: 'Blazer oversize en crêpe de laine, col châle, poches plaquées. La doublure en satin et les boutonnières gainées témoignent de la rigueur artisanale OUTRENOIR.',
      shortDesc: 'Blazer oversize crêpe de laine, col châle, doublure satin.',
      price: 720,
      comparePrice: null,
      sku: 'OUT-MAN-005',
      material: '100% Laine crêpe, Doublure satin',
      care: 'Nettoyage à sec',
      isFeatured: true,
      isNew: true,
      categoryId: catManteaux.id,
      collectionId: colLimited.id,
      tags: ['blazer', 'oversize', 'laine', 'edition-limitee'],
      images: [
        { url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=90', alt: 'Blazer Monolithe — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=90', alt: 'Blazer Monolithe — détail col', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'OUT-MAN-005-XS-N', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'OUT-MAN-005-S-N', qty: 3 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'OUT-MAN-005-M-N', qty: 3 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'OUT-MAN-005-L-N', qty: 2 },
        { sizeId: sizeMap['XS'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-005-XS-G', qty: 1 },
        { sizeId: sizeMap['S'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-005-S-G', qty: 2 },
        { sizeId: sizeMap['M'], colorId: colorMap['gris-anthracite'], sku: 'OUT-MAN-005-M-G', qty: 2 },
      ],
    },
  ];

  for (const pd of productsData) {
    const { images, variants, ...productFields } = pd;
    const product = await prisma.product.create({
      data: {
        ...productFields,
        price: productFields.price,
        comparePrice: productFields.comparePrice ?? undefined,
        images: { create: images },
      },
    });

    for (const v of variants) {
      const variant = await prisma.productVariant.create({
        data: {
          productId: product.id,
          sizeId: v.sizeId ?? undefined,
          colorId: v.colorId ?? undefined,
          sku: v.sku,
        },
      });
      await prisma.inventory.create({
        data: {
          productId: product.id,
          variantId: variant.id,
          quantity: v.qty,
          reserved: 0,
          threshold: 3,
        },
      });
    }
  }
  console.log('✓ 20 produits créés avec variantes et stocks');

  // ── Avis ──────────────────────────────────────────────────
  const products = await prisma.product.findMany({ take: 6, select: { id: true } });
  if (products.length > 0) {
    await prisma.review.createMany({
      data: [
        { userId: user1.id, productId: products[0].id, rating: 5, title: 'Qualité exceptionnelle', content: 'Ce manteau est d\'une qualité absolument exceptionnelle. La laine est douce, la coupe parfaite. Je le recommande vivement.', isPublished: true },
        { userId: user2.id, productId: products[0].id, rating: 5, title: 'Chef-d\'œuvre', content: 'Un investissement qui en vaut totalement la peine. Le tissu tombe magnifiquement bien. À posséder absolument.', isPublished: true },
        { userId: user3.id, productId: products[2].id, rating: 4, title: 'Très belle chemise', content: 'La soie est d\'une douceur remarquable, le tombé est parfait. Je retire une étoile uniquement pour les délais de livraison.', isPublished: true },
        { userId: user1.id, productId: products[4].id, rating: 5, title: 'Le pantalon parfait', content: 'Impossible de se lasser de ce pantalon. Polyvalent, élégant, confortable. La coupe palazzo donne une allure folle.', isPublished: true },
      ],
    });
  }
  console.log('✓ Avis créés');

  // ── Commandes fictives ────────────────────────────────────
  const allProducts = await prisma.product.findMany({
    include: { variants: { include: { size: true, color: true } } },
    take: 10,
  });

  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ON-2024-0001',
      userId: user1.id,
      status: OrderStatus.DELIVERED,
      subtotal: 1670,
      shippingCost: 0,
      tax: 278.33,
      total: 1948.33,
      shippingAddressId: addr1.id,
      billingAddressId: addr1.id,
      shippingMethod: 'Express Premium',
      trackingNumber: 'FR123456789',
    },
  });

  if (allProducts[0] && allProducts[0].variants[0]) {
    await prisma.orderItem.create({
      data: {
        orderId: order1.id,
        productId: allProducts[0].id,
        variantId: allProducts[0].variants[0].id,
        quantity: 1,
        unitPrice: allProducts[0].price,
        total: allProducts[0].price,
        productName: allProducts[0].name,
        variantInfo: `${allProducts[0].variants[0].size?.label ?? ''} / ${allProducts[0].variants[0].color?.label ?? ''}`,
      },
    });
  }

  await prisma.payment.create({
    data: {
      orderId: order1.id,
      amount: 1948.33,
      status: PaymentStatus.SUCCEEDED,
      provider: 'stripe',
      providerPaymentId: 'pi_mock_1234567890',
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ON-2024-0002',
      userId: user2.id,
      status: OrderStatus.SHIPPED,
      subtotal: 1110,
      shippingCost: 0,
      tax: 185,
      total: 1295,
      shippingAddressId: addr2.id,
      billingAddressId: addr2.id,
      shippingMethod: 'Standard',
      trackingNumber: 'FR987654321',
    },
  });

  if (allProducts[2] && allProducts[2].variants[0]) {
    await prisma.orderItem.create({
      data: {
        orderId: order2.id,
        productId: allProducts[2].id,
        variantId: allProducts[2].variants[0].id,
        quantity: 2,
        unitPrice: allProducts[2].price,
        total: Number(allProducts[2].price) * 2,
        productName: allProducts[2].name,
        variantInfo: `${allProducts[2].variants[0].size?.label ?? ''} / ${allProducts[2].variants[0].color?.label ?? ''}`,
      },
    });
  }

  await prisma.payment.create({
    data: {
      orderId: order2.id,
      amount: 1295,
      status: PaymentStatus.SUCCEEDED,
      provider: 'stripe',
      providerPaymentId: 'pi_mock_0987654321',
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'ON-2024-0003',
      userId: user1.id,
      status: OrderStatus.PROCESSING,
      subtotal: 780,
      shippingCost: 0,
      tax: 130,
      total: 910,
      shippingAddressId: addr1.id,
      billingAddressId: addr1.id,
      shippingMethod: 'Express Premium',
    },
  });

  if (allProducts[6] && allProducts[6].variants[0]) {
    await prisma.orderItem.create({
      data: {
        orderId: order3.id,
        productId: allProducts[6].id,
        variantId: allProducts[6].variants[0].id,
        quantity: 1,
        unitPrice: allProducts[6].price,
        total: allProducts[6].price,
        productName: allProducts[6].name,
        variantInfo: `${allProducts[6].variants[0].size?.label ?? ''} / ${allProducts[6].variants[0].color?.label ?? ''}`,
      },
    });
  }

  await prisma.payment.create({
    data: {
      orderId: order3.id,
      amount: 910,
      status: PaymentStatus.SUCCEEDED,
      provider: 'stripe',
      providerPaymentId: 'pi_mock_1122334455',
    },
  });

  console.log('✓ Commandes fictives créées');

  // ── Logs admin ────────────────────────────────────────────
  await prisma.adminLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      entity: 'Product',
      details: { message: 'Initialisation du catalogue produits' },
    },
  });
  console.log('✓ Logs admin créés');

  await seedCMS();

  console.log('\n✅ Seed OUTRENOIR terminé avec succès !');
  console.log('─────────────────────────────────────────────');
  console.log('👤 Admin :  admin@outrenoir.com / Admin@Outrenoir2024!');
  console.log('👤 Client : sophie.martin@email.com / Password123!');
  console.log('─────────────────────────────────────────────\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// CMS — Seed du contenu des pages
// ─────────────────────────────────────────────────────────────────────────────

async function seedCMS() {
  console.log('🌱 Seed CMS — contenu des pages...');

  // Section n'a pas de contrainte unique native : on cherche par (pageId, type)
  // et on met à jour si existant, sinon on crée.
  async function getOrCreateSection(
    pageId: string,
    type: string,
    title: string,
    order: number
  ) {
    const existing = await prisma.section.findFirst({ where: { pageId, type } });
    if (existing) {
      return prisma.section.update({ where: { id: existing.id }, data: { title, order } });
    }
    return prisma.section.create({ data: { pageId, type, title, order } });
  }

  // Upsert d'un SectionField par la contrainte unique @@unique([sectionId, key]).
  async function upsertField(
    sectionId: string,
    key: string,
    label: string,
    type: string,
    value: string,
    order: number
  ) {
    return prisma.sectionField.upsert({
      where: { sectionId_key: { sectionId, key } },
      update: { label, type, value, order },
      create: { sectionId, key, label, type, value, order },
    });
  }

  // ── Page : Accueil ────────────────────────────────────────────────────────

  const home = await prisma.pageContent.upsert({
    where: { slug: 'home' },
    update: { title: "Page d'accueil", isPublished: true },
    create: { slug: 'home', title: "Page d'accueil", isPublished: true },
  });

  const hero = await getOrCreateSection(home.id, 'hero', 'Bloc Hero', 1);
  await upsertField(hero.id, 'title',    'Titre principal', 'text',     "L'ÉLÉGANCE\nÀ L'ÉTAT PUR",                                                                                                    1);
  await upsertField(hero.id, 'subtitle', 'Sous-titre',      'textarea', "Découvrez notre collection exclusive de pièces intemporelles, conçues pour celles et ceux qui refusent de choisir entre l'art et la mode.", 2);
  await upsertField(hero.id, 'ctaText',  'Texte du bouton', 'text',     'Explorer la collection',                                                                                                        3);
  await upsertField(hero.id, 'ctaUrl',   'Lien du bouton',  'url',      '/boutique',                                                                                                                     4);
  await upsertField(hero.id, 'imageUrl', 'Image de fond',   'image',    '',                                                                                                                              5);

  const colSec = await getOrCreateSection(home.id, 'collections', 'Section Collections', 2);
  await upsertField(colSec.id, 'title',        'Titre de section',          'text',  'NOS COLLECTIONS',                       1);
  await upsertField(colSec.id, 'col1Title',    'Collection 1 — Titre',      'text',  'Automne / Hiver',                       2);
  await upsertField(colSec.id, 'col1Subtitle', 'Collection 1 — Sous-titre', 'text',  '24/25',                                 3);
  await upsertField(colSec.id, 'col1Url',      'Collection 1 — Lien',       'url',   '/boutique?collection=automne-hiver',     4);
  await upsertField(colSec.id, 'col1ImageUrl', 'Collection 1 — Image',      'image', '',                                      5);
  await upsertField(colSec.id, 'col2Title',    'Collection 2 — Titre',      'text',  'Signature',                             6);
  await upsertField(colSec.id, 'col2Subtitle', 'Collection 2 — Sous-titre', 'text',  'Intemporel',                            7);
  await upsertField(colSec.id, 'col2Url',      'Collection 2 — Lien',       'url',   '/boutique?collection=signature',         8);
  await upsertField(colSec.id, 'col2ImageUrl', 'Collection 2 — Image',      'image', '',                                      9);
  await upsertField(colSec.id, 'col3Title',    'Collection 3 — Titre',      'text',  'Édition Limitée',                      10);
  await upsertField(colSec.id, 'col3Subtitle', 'Collection 3 — Sous-titre', 'text',  'Exclusivité',                          11);
  await upsertField(colSec.id, 'col3Url',      'Collection 3 — Lien',       'url',   '/boutique?collection=edition-limitee',  12);
  await upsertField(colSec.id, 'col3ImageUrl', 'Collection 3 — Image',      'image', '',                                     13);

  const feat = await getOrCreateSection(home.id, 'featured-products', 'Produits Vedettes', 3);
  await upsertField(feat.id, 'title',    'Titre de section', 'text', 'SÉLECTION DU MOMENT',           1);
  await upsertField(feat.id, 'subtitle', 'Sous-titre',       'text', 'Des pièces choisies avec soin', 2);
  await upsertField(feat.id, 'ctaText',  'Texte du bouton',  'text', 'Voir toute la collection',      3);
  await upsertField(feat.id, 'ctaUrl',   'Lien du bouton',   'url',  '/boutique',                     4);

  console.log('✓ Page "home" créée');

  // ── Page : À propos ───────────────────────────────────────────────────────

  const about = await prisma.pageContent.upsert({
    where: { slug: 'a-propos' },
    update: { title: 'À propos', isPublished: true },
    create: { slug: 'a-propos', title: 'À propos', isPublished: true },
  });

  const aboutSec = await getOrCreateSection(about.id, 'text', 'Bloc À propos', 1);
  await upsertField(aboutSec.id, 'title',   'Titre',   'text',     'NOTRE HISTOIRE',                                                                                    1);
  await upsertField(aboutSec.id, 'content', 'Contenu', 'textarea', "OUTRENOIR est née de la conviction que le luxe véritable réside dans la discrétion et la perfection des détails.", 2);

  console.log('✓ Page "a-propos" créée');

  // ── Page : Mentions légales ───────────────────────────────────────────────

  const mentions = await prisma.pageContent.upsert({
    where: { slug: 'mentions-legales' },
    update: { title: 'Mentions légales', isPublished: true },
    create: { slug: 'mentions-legales', title: 'Mentions légales', isPublished: true },
  });

  const mentionsSec = await getOrCreateSection(mentions.id, 'legal', 'Contenu mentions légales', 1);
  await upsertField(mentionsSec.id, 'title',   'Titre',   'text',     'MENTIONS LÉGALES',                                                                    1);
  await upsertField(mentionsSec.id, 'content', 'Contenu', 'textarea', "Éditeur du site : OUTRENOIR SAS\nSiège social : Paris, France\nRCS : à compléter",    2);

  console.log('✓ Page "mentions-legales" créée');

  // ── Page : CGV ────────────────────────────────────────────────────────────

  const cgv = await prisma.pageContent.upsert({
    where: { slug: 'cgv' },
    update: { title: 'Conditions Générales de Vente', isPublished: true },
    create: { slug: 'cgv', title: 'Conditions Générales de Vente', isPublished: true },
  });

  const cgvSec = await getOrCreateSection(cgv.id, 'legal', 'Contenu CGV', 1);
  await upsertField(cgvSec.id, 'title',   'Titre',   'text',     'CONDITIONS GÉNÉRALES DE VENTE',    1);
  await upsertField(cgvSec.id, 'content', 'Contenu', 'textarea', "À compléter par l'équipe juridique.", 2);

  console.log('✓ Page "cgv" créée');

  // ── Page : Politique de confidentialité ──────────────────────────────────

  const conf = await prisma.pageContent.upsert({
    where: { slug: 'confidentialite' },
    update: { title: 'Politique de confidentialité', isPublished: true },
    create: { slug: 'confidentialite', title: 'Politique de confidentialité', isPublished: true },
  });

  const confSec = await getOrCreateSection(conf.id, 'legal', 'Contenu confidentialité', 1);
  await upsertField(confSec.id, 'title',   'Titre',   'text',     'POLITIQUE DE CONFIDENTIALITÉ',       1);
  await upsertField(confSec.id, 'content', 'Contenu', 'textarea', "À compléter par l'équipe juridique.", 2);

  console.log('✓ Page "confidentialite" créée');
  console.log('✅ Seed CMS terminé\n');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
