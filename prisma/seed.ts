// prisma/seed.ts â€” Données OUTRENOIR
import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('ðŸŒ± Initialisation du seed OUTRENOIR...\n');

  // â”€â”€ Nettoyage â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
  await prisma.siteContent.deleteMany();

  // â”€â”€ Tailles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const sizes = await Promise.all([
    prisma.size.create({ data: { name: 'XXS', label: 'XXS', order: 0 } }),
    prisma.size.create({ data: { name: 'XS', label: 'XS', order: 1 } }),
    prisma.size.create({ data: { name: 'S', label: 'S', order: 2 } }),
    prisma.size.create({ data: { name: 'M', label: 'M', order: 3 } }),
    prisma.size.create({ data: { name: 'L', label: 'L', order: 4 } }),
    prisma.size.create({ data: { name: 'XL', label: 'XL', order: 5 } }),
    prisma.size.create({ data: { name: 'XXL', label: 'XXL', order: 6 } }),
  ]);

  const sizeMap: Record<string, string> = {};
  sizes.forEach(s => { sizeMap[s.name] = s.id; });
  console.log('âœ“ Tailles créées');

  // â”€â”€ Couleurs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const colors = await Promise.all([
    prisma.color.create({ data: { name: 'noir', label: 'Noir', hex: '#0A0A0A' } }),
    prisma.color.create({ data: { name: 'ivoire', label: 'Ivoire', hex: '#F5F0E8' } }),
    prisma.color.create({ data: { name: 'gris-anthracite', label: 'Gris Anthracite', hex: '#2A2A2A' } }),
    prisma.color.create({ data: { name: 'blanc', label: 'Blanc', hex: '#FAFAF8' } }),
  ]);

  const colorMap: Record<string, string> = {};
  colors.forEach(c => { colorMap[c.name] = c.id; });
  console.log('âœ“ Couleurs créées');

  // â”€â”€ Catégories â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const catHauts = await prisma.category.create({
    data: { name: 'Hauts', slug: 'hauts', description: 'Chemises, tee-shirts et pièces de dessus OUTRENOIR', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800' },
  });
  const catBas = await prisma.category.create({
    data: { name: 'Bas', slug: 'bas', description: 'Denim flare et pantalons OUTRENOIR', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800' },
  });
  const catOuterwear = await prisma.category.create({
    data: { name: 'Outerwear', slug: 'outerwear', description: 'Vestes et manteaux OUTRENOIR', image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800' },
  });
  const catAccessoires = await prisma.category.create({
    data: { name: 'Accessoires', slug: 'accessoires', description: 'Sacs et accessoires OUTRENOIR', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800' },
  });
  console.log('âœ“ Catégories créées');

  // â”€â”€ Collections â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const colAH = await prisma.collection.create({
    data: {
      name: 'Automne / Hiver',
      slug: 'automne-hiver',
      description: 'Construction textile expérimentale pour la saison froide. Matières qui absorbent la lumière. Silhouettes structurées comme des architectures portées.',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200',
      season: 'AH',
      year: 2024,
    },
  });
  const colSignature = await prisma.collection.create({
    data: {
      name: 'Signature',
      slug: 'signature',
      description: 'Les pièces permanentes de la maison. Chaque silhouette réduite Ã  l\'essentiel â€” rien de superflu, rien d\'absent.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200',
      season: 'Permanente',
      year: 2023,
    },
  });
  const colLimited = await prisma.collection.create({
    data: {
      name: 'Édition Limitée',
      slug: 'edition-limitee',
      description: 'Pièces en tirage restreint. Des objets à part entière, conçus pour durer au-delà de la saison.',
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200',
      season: 'Limitée',
      year: 2024,
    },
  });
  const colEte = await prisma.collection.create({
    data: {
      name: 'Printemps / Été',
      slug: 'ete',
      description: 'Matières légères, coupes aériennes. La construction OUTRENOIR en version estivale — rigueur structurelle, légèreté textile.',
      image: 'https://images.unsplash.com/photo-1499939667766-4afef946ea0?w=1200',
      season: 'PE',
      year: 2025,
    },
  });
  console.log('âœ“ Collections créées');

  // â”€â”€ Utilisateurs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const hashedPassword = await bcrypt.hash('Password123!', 12);
  const hashedAdminPass = await bcrypt.hash('Admin@Outrenoir2024!', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@outrenoir.eu',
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
      email: 'client@outrenoir.eu',
      name: 'Mathieu Salis',
      firstName: 'Mathieu',
      lastName: 'Salis',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
      phone: '+33 6 12 34 56 78',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'demo@outrenoir.eu',
      name: 'Léa Fontaine',
      firstName: 'Léa',
      lastName: 'Fontaine',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'test@outrenoir.eu',
      name: 'Jonas Merle',
      firstName: 'Jonas',
      lastName: 'Merle',
      password: hashedPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
    },
  });
  console.log('âœ“ Utilisateurs créés');

  // â”€â”€ Adresses â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const addr1 = await prisma.address.create({
    data: {
      userId: user1.id,
      firstName: 'Mathieu',
      lastName: 'Salis',
      address1: '14 Rue de Rivoli',
      city: 'Paris',
      zipCode: '75001',
      country: 'FR',
      isDefault: true,
    },
  });

  const addr2 = await prisma.address.create({
    data: {
      userId: user2.id,
      firstName: 'Léa',
      lastName: 'Fontaine',
      address1: '7 Rue du Faubourg Saint-Honoré',
      city: 'Paris',
      zipCode: '75008',
      country: 'FR',
      isDefault: true,
    },
  });

  // â”€â”€ Produits â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const productsData = [
    // â”€â”€ PRODUITS RÃ‰ELS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    {
      name: 'Denim Flare â€“ Texture Ivoire',
      slug: 'denim-flare-texture-ivoire',
      description: 'Un denim flare sculpté dans un tissu texturé ivoire Ã  grains subtils. La coupe évasée reprend les codes du flare pour les projeter dans une esthétique contemporaine et minimaliste. Le lavage brut révèle des nuances de lumière changeantes selon l\'angle d\'observation â€” une surface vivante. Taille haute structurée, évasement progressif Ã  partir du genou.',
      shortDesc: 'Denim flare texturé, teinte ivoire. Taille haute. Coupe évasée architecturale.',
      price: 840,
      comparePrice: null,
      sku: 'ON-BAS-001-I',
      material: '98% Coton, 2% Ã‰lasthanne â€” Texture grain premium',
      care: 'Lavage machine 30Â°C retourné. Ne pas essorer.',
      isFeatured: true,
      isNew: true,
      categoryId: catBas.id,
      collectionId: colAH.id,
      tags: ['denim', 'flare', 'ivoire', 'bas', 'texture'],
      images: [
        { url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&q=90', alt: 'Denim Flare Texture Ivoire â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=90', alt: 'Denim Flare Texture Ivoire â€” détail texture', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['ivoire'], sku: 'ON-BAS-001-I-XS', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'ON-BAS-001-I-S', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'ON-BAS-001-I-M', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['ivoire'], sku: 'ON-BAS-001-I-L', qty: 3 },
      ],
    },
    {
      name: 'Denim Flare â€“ Texture Noire',
      slug: 'denim-flare-texture-noire',
      description: 'La déclinaison noire du Denim Flare Texture. Un noir profond non uniformisé, qui absorbe la lumière différemment selon la torsion du tissu â€” faisant écho Ã  l\'outrenoir de Pierre Soulages. Coupe haute structurée, évasement progressif Ã  partir du genou. Une pièce pilier de la maison.',
      shortDesc: 'Denim flare texturé noir profond. Taille haute structurée. Pièce signature.',
      price: 840,
      comparePrice: null,
      sku: 'ON-BAS-001-N',
      material: '98% Coton, 2% Ã‰lasthanne â€” Texture grain premium',
      care: 'Lavage machine 30Â°C retourné. Ne pas essorer.',
      isFeatured: true,
      isNew: false,
      categoryId: catBas.id,
      collectionId: colSignature.id,
      tags: ['denim', 'flare', 'noir', 'bas', 'texture', 'signature'],
      images: [
        { url: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=90', alt: 'Denim Flare Texture Noire â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b0f5e?w=800&q=90', alt: 'Denim Flare Texture Noire â€” détail coupe', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-BAS-001-N-XS', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-BAS-001-N-S', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-BAS-001-N-M', qty: 7 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-BAS-001-N-L', qty: 4 },
      ],
    },
    {
      name: 'Chemise â€“ Texture Noire',
      slug: 'chemise-texture-noire',
      description: 'Une chemise de construction rigoureuse, taillée dans un tissu texturé noir Ã  effets de surface changeants. Le col structuré et les manches légèrement oversize créent une présence architecturale. Boutonnage dissimulé en faÃ§ade. Pensée comme extension du corps â€” entre protection et révélation.',
      shortDesc: 'Chemise structurée tissu texturé noir. Col architectural. Boutonnage dissimulé.',
      price: 490,
      comparePrice: null,
      sku: 'ON-HAU-001',
      material: '100% Coton texturé â€” grammage lourd 280 g/mÂ²',
      care: 'Lavage main froid ou pressing. Ne pas essorer.',
      isFeatured: true,
      isNew: false,
      categoryId: catHauts.id,
      collectionId: colSignature.id,
      tags: ['chemise', 'texture', 'noir', 'hauts', 'signature'],
      images: [
        { url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=90', alt: 'Chemise Texture Noire â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1581044777550-4cfa30f0eb39?w=800&q=90', alt: 'Chemise Texture Noire â€” détail tissu', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-HAU-001-XS', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-HAU-001-S', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-HAU-001-M', qty: 7 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-HAU-001-L', qty: 4 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'ON-HAU-001-XL', qty: 2 },
      ],
    },
    {
      name: 'Tee Shirt Sans Manche Barbelés Noirs',
      slug: 'tee-shirt-sans-manche-barbeles',
      description: 'Tee-shirt sans manche en jersey épais noir. Le motif barbelés, imprimé Ã  la sérigraphie sur le devant, dialogue avec la tension propre Ã  l\'esthétique OUTRENOIR â€” entre douceur du coton et aspérité de l\'imprimé. Encolure légèrement élargie, ourlets bruts. Une pièce directe, sans compromis.',
      shortDesc: 'Tee-shirt sans manche jersey épais 280 g/mÂ². Imprimé barbelés sérigraphiés. Encolure élargie.',
      price: 235,
      comparePrice: null,
      sku: 'ON-HAU-002',
      material: '100% Coton jersey â€” 280 g/mÂ²',
      care: 'Lavage machine 30Â°C retourné. Séchage Ã  plat.',
      isFeatured: true,
      isNew: true,
      categoryId: catHauts.id,
      collectionId: colAH.id,
      tags: ['tee-shirt', 'sans-manche', 'barbeles', 'noir', 'hauts'],
      images: [
        { url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=90', alt: 'Tee Shirt Sans Manche Barbelés â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90', alt: 'Tee Shirt Sans Manche Barbelés â€” détail imprimé', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-HAU-002-XS', qty: 8 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-HAU-002-S', qty: 12 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-HAU-002-M', qty: 10 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-HAU-002-L', qty: 7 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'ON-HAU-002-XL', qty: 4 },
      ],
    },
    {
      name: 'Outrenoir Tee Shirt Sans Manche Barbelés Noirs',
      slug: 'outrenoir-tee-shirt-barbeles',
      description: 'Version estampillée de la maison. MÃªme construction jersey épais 280 g/mÂ², mÃªme imprimé barbelés sérigraphiés en face â€” avec l\'identité OUTRENOIR imprimée en relief au dos. Pièce en tirage restreint. Une présence double : avant et arrière, barbelés et signature.',
      shortDesc: 'Tee-shirt sans manche barbelés. Logo OUTRENOIR en relief dos. Édition limitée.',
      price: 235,
      comparePrice: null,
      sku: 'ON-HAU-003',
      material: '100% Coton jersey â€” 280 g/mÂ²',
      care: 'Lavage machine 30Â°C retourné. Séchage Ã  plat.',
      isFeatured: false,
      isNew: true,
      categoryId: catHauts.id,
      collectionId: colLimited.id,
      tags: ['tee-shirt', 'sans-manche', 'barbeles', 'outrenoir', 'edition-limitee'],
      images: [
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90', alt: 'Outrenoir Tee Shirt Barbelés â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=90', alt: 'Outrenoir Tee Shirt Barbelés â€” vue dos', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-HAU-003-XS', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-HAU-003-S', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-HAU-003-M', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-HAU-003-L', qty: 3 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'ON-HAU-003-XL', qty: 2 },
      ],
    },
    {
      name: 'Sac Texturé â€“ Halo',
      slug: 'sac-texture-halo',
      description: 'Un sac Ã  main structuré en cuir texturé noir. La surface en relief joue avec la lumière ambiente, créant un effet de halo changeant selon l\'angle d\'observation â€” d\'oÃ¹ son nom. Silhouette compacte et rigide, fermeture Ã  pression dissimulée. Bandoulière fine réglable incluse. Doublure satinée noire.',
      shortDesc: 'Sac structuré cuir texturé noir. Effet halo lumineux. Bandoulière amovible.',
      price: 420,
      comparePrice: null,
      sku: 'ON-ACC-001',
      material: 'Cuir texturé pleine fleur â€” Doublure satin noir',
      care: 'Entretenir avec crème nourrissante cuir. Conserver en pochon.',
      isFeatured: true,
      isNew: false,
      categoryId: catAccessoires.id,
      collectionId: colSignature.id,
      tags: ['sac', 'cuir', 'texture', 'halo', 'accessoire', 'signature'],
      images: [
        { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=90', alt: 'Sac Texturé Halo â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=90', alt: 'Sac Texturé Halo â€” détail texture', position: 1 },
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=90', alt: 'Sac Texturé Halo â€” vue dos', position: 2 },
      ],
      variants: [
        { sizeId: null, colorId: colorMap['noir'], sku: 'ON-ACC-001-N', qty: 12 },
      ],
    },
    // â”€â”€ PIÃˆCES COMPLÃ‰MENTAIRES COHÃ‰RENTES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    {
      name: 'Hoodie Oversize â€“ Sculpture',
      slug: 'hoodie-oversize-sculpture',
      description: 'Un hoodie de coupe oversize prononcée, en molleton épais brossé cÃ´té intérieur. La capuche volumineuse et les emmanchures descendantes créent une silhouette architecturale. Sans broderie ni imprimé parasite â€” la forme seule comme signature. Cordons plats, bords-cÃ´tes renforcés, poche ventrale dissimulée.',
      shortDesc: 'Hoodie oversize molleton épais brossé. Coupe architecturale. Sans ornement.',
      price: 380,
      comparePrice: null,
      sku: 'ON-HAU-004',
      material: '80% Coton, 20% Polyester â€” 400 g/mÂ² brossé',
      care: 'Lavage machine 30Â°C retourné. Séchage Ã  plat.',
      isFeatured: false,
      isNew: false,
      categoryId: catHauts.id,
      collectionId: colSignature.id,
      tags: ['hoodie', 'oversize', 'noir', 'hauts', 'sculpture'],
      images: [
        { url: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=800&q=90', alt: 'Hoodie Oversize Sculpture â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=90', alt: 'Hoodie Oversize Sculpture â€” vue dos', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-HAU-004-XS', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-HAU-004-S', qty: 9 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-HAU-004-M', qty: 10 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-HAU-004-L', qty: 7 },
        { sizeId: sizeMap['XL'], colorId: colorMap['noir'], sku: 'ON-HAU-004-XL', qty: 4 },
      ],
    },
    {
      name: 'Veste Oversize â€“ Structure',
      slug: 'veste-oversize-structure',
      description: 'Veste oversize en gabardine de coton lourd. Les épaules légèrement tombantes et la longueur mi-cuisse créent une présence sculpturale. Poches fendues dissimulées. Dos structuré avec coutures soulignées. Une pièce centrale pour les transitions de saison â€” entre protection et silhouette.',
      shortDesc: 'Veste oversize gabardine coton lourd. Coupe tombante sculptée. Poches dissimulées.',
      price: 690,
      comparePrice: null,
      sku: 'ON-OUT-001',
      material: '100% Coton gabardine lourd â€” 320 g/mÂ²',
      care: 'Nettoyage Ã  sec recommandé.',
      isFeatured: false,
      isNew: true,
      categoryId: catOuterwear.id,
      collectionId: colAH.id,
      tags: ['veste', 'oversize', 'gabardine', 'noir', 'outerwear'],
      images: [
        { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=90', alt: 'Veste Oversize Structure â€” vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90', alt: 'Veste Oversize Structure â€” vue dos', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-OUT-001-XS', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-OUT-001-S', qty: 5 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-OUT-001-M', qty: 4 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-OUT-001-L', qty: 2 },
      ],
    },
    {
      name: 'Manteau Long â€“ Abysses',
      slug: 'manteau-long-abysses',
      description: 'Manteau long en laine double-face noire. La silhouette droite et le tombé rigoureux en font une pièce architecturale Ã  part entière. Aucun détail superflu : deux poches verticales cachées, un seul bouton pression en bas. La matière noire capte la lumière sans la réfléchir â€” un vÃªtement qui disparaÃ®t dans l\'espace pour révéler qui le porte.',
      shortDesc: 'Manteau long laine double-face noire. Coupe droite architecturale. Finitions épurées.',
      price: 890,
      comparePrice: null,
      sku: 'ON-OUT-002',
      material: '100% Laine vierge double-face italienne',
      care: 'Nettoyage Ã  sec uniquement.',
      isFeatured: true,
      isNew: false,
      categoryId: catOuterwear.id,
      collectionId: colAH.id,
      tags: ['manteau', 'laine', 'noir', 'long', 'outerwear'],
      images: [
        { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=90', alt: 'Manteau Long Abysses â€” silhouette', position: 0 },
        { url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=90', alt: 'Manteau Long Abysses â€” vue face', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-OUT-002-XS', qty: 2 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-OUT-002-S', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-OUT-002-M', qty: 3 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-OUT-002-L', qty: 2 },
      ],
    },
    {
      name: 'Pantalon Droit â€“ Minéral',
      slug: 'pantalon-droit-mineral',
      description: 'Pantalon droit taille haute en gabardine de laine anthracite. Les plis creux sur le devant et la coupe rectiligne confèrent une allure d\'une précision minimaliste. Pas de broderie, pas d\'ornement â€” la coupe seule constitue l\'esthétique. Une pièce Ã  porter avec la Chemise Texture Noire ou le Manteau Long Abysses.',
      shortDesc: 'Pantalon droit taille haute gabardine anthracite. Plis creux. Coupe épurée.',
      price: 520,
      comparePrice: null,
      sku: 'ON-BAS-002',
      material: '98% Laine, 2% Ã‰lasthanne â€” Gabardine italienne',
      care: 'Nettoyage Ã  sec recommandé.',
      isFeatured: false,
      isNew: false,
      categoryId: catBas.id,
      collectionId: colSignature.id,
      tags: ['pantalon', 'droit', 'anthracite', 'gabardine', 'bas'],
      images: [
        { url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=90', alt: 'Pantalon Droit Mineral — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b0f5e?w=800&q=90', alt: 'Pantalon Droit Mineral — detail coupe', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['gris-anthracite'], sku: 'ON-BAS-002-XS-A', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['gris-anthracite'], sku: 'ON-BAS-002-S-A', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['gris-anthracite'], sku: 'ON-BAS-002-M-A', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['gris-anthracite'], sku: 'ON-BAS-002-L-A', qty: 3 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-BAS-002-S-N', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-BAS-002-M-N', qty: 3 },
      ],
    },
    // ── COLLECTION ÉTÉ ──────────────────────────────────────
    {
      name: 'Chemise Lin Surdimensionnée',
      slug: 'chemise-lin-surdimensionnee',
      description: 'Chemise oversize en lin naturel ivoire. Col structuré tombant, manches larges avec ourlet roulé. La construction reste rigoureuse malgré la légèreté du tissu — une pièce estivale OUTRENOIR qui garde l\'architecture de la maison. À porter ouverte sur un bas structuré ou boutonnée seule.',
      shortDesc: 'Chemise oversize lin ivoire. Col structuré. Coupe architecturale estivale.',
      price: 390,
      comparePrice: null,
      sku: 'ON-HAU-ETE-001',
      material: '100% Lin naturel — grammage medium 185 g/m²',
      care: 'Lavage machine 30°C délicat. Séchage à plat.',
      isFeatured: true,
      isNew: true,
      categoryId: catHauts.id,
      collectionId: colEte.id,
      tags: ['chemise', 'lin', 'ivoire', 'oversize', 'ete', 'hauts'],
      images: [
        { url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=90', alt: 'Chemise Lin Surdimensionnée — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?w=800&q=90', alt: 'Chemise Lin Surdimensionnée — détail col', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-001-XS', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-001-S', qty: 7 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-001-M', qty: 6 },
        { sizeId: sizeMap['L'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-001-L', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['blanc'], sku: 'ON-HAU-ETE-001-S-B', qty: 4 },
        { sizeId: sizeMap['M'], colorId: colorMap['blanc'], sku: 'ON-HAU-ETE-001-M-B', qty: 3 },
      ],
    },
    {
      name: 'Short Droit Structuré',
      slug: 'short-droit-structure',
      description: 'Short taille haute à jambes droites larges, en coton sergé noir. La coupe volumineuse et la ceinture structurée maintiennent une présence architecturale y compris dans les formats courts. Poches plaquées à double couture visible. Une pièce qui refuse l\'idée que le short ne peut pas avoir de caractère.',
      shortDesc: 'Short taille haute coton sergé noir. Coupe large structurée. Poches plaquées.',
      price: 345,
      comparePrice: null,
      sku: 'ON-BAS-ETE-001',
      material: '100% Coton sergé — grammage lourd 260 g/m²',
      care: 'Lavage machine 30°C retourné. Ne pas essorer.',
      isFeatured: true,
      isNew: true,
      categoryId: catBas.id,
      collectionId: colEte.id,
      tags: ['short', 'noir', 'coton', 'structure', 'ete', 'bas'],
      images: [
        { url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=90', alt: 'Short Droit Structuré — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=90', alt: 'Short Droit Structuré — détail coupe', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['noir'], sku: 'ON-BAS-ETE-001-XS', qty: 4 },
        { sizeId: sizeMap['S'], colorId: colorMap['noir'], sku: 'ON-BAS-ETE-001-S', qty: 6 },
        { sizeId: sizeMap['M'], colorId: colorMap['noir'], sku: 'ON-BAS-ETE-001-M', qty: 5 },
        { sizeId: sizeMap['L'], colorId: colorMap['noir'], sku: 'ON-BAS-ETE-001-L', qty: 3 },
      ],
    },
    {
      name: 'Débardeur Sculpture',
      slug: 'debardeur-sculpture',
      description: 'Débardeur en jersey épais ivoire. Encolure asymétrique légèrement décalée sur l\'épaule gauche, ourlet brut traité. La coupe joue sur la tension entre le volume du tissu et la coupe resserrée — ni moulant, ni flottant. Une présence discrète mais affirmée, idéale en pièce centrale ou sous une chemise ouverte.',
      shortDesc: 'Débardeur jersey épais ivoire. Encolure asymétrique. Ourlet brut.',
      price: 265,
      comparePrice: null,
      sku: 'ON-HAU-ETE-002',
      material: '95% Coton, 5% Élasthanne — Jersey premium 220 g/m²',
      care: 'Lavage machine 30°C. Séchage naturel.',
      isFeatured: false,
      isNew: true,
      categoryId: catHauts.id,
      collectionId: colEte.id,
      tags: ['debardeur', 'ivoire', 'asymetrique', 'jersey', 'ete', 'hauts'],
      images: [
        { url: 'https://images.unsplash.com/photo-1503342452485-86b4366db6d4?w=800&q=90', alt: 'Débardeur Sculpture — vue face', position: 0 },
        { url: 'https://images.unsplash.com/photo-1512327536842-5aa37d1ba3e3?w=800&q=90', alt: 'Débardeur Sculpture — détail encolure', position: 1 },
      ],
      variants: [
        { sizeId: sizeMap['XS'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-002-XS', qty: 5 },
        { sizeId: sizeMap['S'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-002-S', qty: 8 },
        { sizeId: sizeMap['M'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-002-M', qty: 6 },
        { sizeId: sizeMap['L'], colorId: colorMap['ivoire'], sku: 'ON-HAU-ETE-002-L', qty: 4 },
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
  console.log('✓ Produits créés avec variantes et stocks');

  // ── Avis ──────────────────────────────────────────────────
  const products = await prisma.product.findMany({ take: 6, select: { id: true } });
  if (products.length >= 3) {
    await prisma.review.createMany({
      data: [
        {
          userId: user1.id,
          productId: products[0].id,
          rating: 5,
          title: 'Une pièce à part',
          content: 'Le Denim Flare est exactement ce que j\'attendais. La texture change selon la lumière, c\'est fascinant. Coupe impeccable.',
          isPublished: true,
        },
        {
          userId: user2.id,
          productId: products[0].id,
          rating: 5,
          title: 'Qualité rare',
          content: 'On sent immédiatement la différence. Le tissu a du corps, la coupe est architecturale. Un investissement qui en vaut la peine.',
          isPublished: true,
        },
        {
          userId: user3.id,
          productId: products[2].id,
          rating: 5,
          title: 'La chemise parfaite',
          content: 'Tombé irréprochable. La texture noire joue avec la lumière de manière subtile. Je la porte avec tout.',
          isPublished: true,
        },
        {
          userId: user1.id,
          productId: products[3].id,
          rating: 4,
          title: 'Imprimé fort',
          content: 'Le tee-shirt barbelés est une vraie déclaration. Jersey épais, coupe juste. Encolure légèrement plus large qu\'attendu mais ça marche bien.',
          isPublished: true,
        },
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
      subtotal: 1330,
      shippingCost: 0,
      tax: 221.67,
      total: 1551.67,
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
      amount: 1551.67,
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
      subtotal: 655,
      shippingCost: 0,
      tax: 109.17,
      total: 764.17,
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
        quantity: 1,
        unitPrice: allProducts[2].price,
        total: allProducts[2].price,
        productName: allProducts[2].name,
        variantInfo: `${allProducts[2].variants[0].size?.label ?? ''} / ${allProducts[2].variants[0].color?.label ?? ''}`,
      },
    });
  }

  await prisma.payment.create({
    data: {
      orderId: order2.id,
      amount: 764.17,
      status: PaymentStatus.SUCCEEDED,
      provider: 'stripe',
      providerPaymentId: 'pi_mock_0987654321',
    },
  });

  // ── Logs admin ────────────────────────────────────────────
  await prisma.adminLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      entity: 'Product',
      details: { message: 'Initialisation du catalogue produits OUTRENOIR' },
    },
  });
  console.log('✓ Logs admin créés');

  // ── Contenu CMS — Homepage ──────────────────────────────
  await prisma.siteContent.createMany({
    data: [
      // Hero
      { key: 'hero.image',               value: '/natback.png',                                                                          type: 'IMAGE',    label: 'Image de fond',             section: 'hero',        order: 0 },
      { key: 'hero.overline',            value: 'Aesthetic requirements',                                                                type: 'TEXT',     label: 'Texte au-dessus du titre',  section: 'hero',        order: 1 },
      { key: 'hero.title_line1',         value: 'Beyond',                                                                                type: 'TEXT',     label: 'Titre — ligne 1',           section: 'hero',        order: 2 },
      { key: 'hero.title_line2',         value: 'black.',                                                                                type: 'TEXT',     label: 'Titre — ligne 2 (italique)', section: 'hero',       order: 3 },
      { key: 'hero.subtitle',            value: 'A matter of light.',                                                                    type: 'TEXT',     label: 'Sous-titre',                section: 'hero',        order: 4 },
      { key: 'hero.cta_primary_label',   value: 'Explorer la collection',                                                               type: 'TEXT',     label: 'Bouton principal — texte',  section: 'hero',        order: 5 },
      { key: 'hero.cta_primary_href',    value: '/boutique',                                                                             type: 'URL',      label: 'Bouton principal — lien',   section: 'hero',        order: 6 },
      { key: 'hero.cta_secondary_label', value: 'Collection Signature',                                                                 type: 'TEXT',     label: 'Bouton secondaire — texte', section: 'hero',        order: 7 },
      { key: 'hero.cta_secondary_href',  value: '/boutique?collection=signature',                                                       type: 'URL',      label: 'Bouton secondaire — lien',  section: 'hero',        order: 8 },
      { key: 'hero.credit',              value: 'Direction créative — Aristote Luciani',                                                type: 'TEXT',     label: 'Crédit vertical',           section: 'hero',        order: 9 },
      // Collections
      { key: 'collections.overline',              value: 'Nos Collections',                                                             type: 'TEXT',     label: 'Sur-titre',                 section: 'collections', order: 0 },
      { key: 'collections.title',                  value: 'Formes & matières',                                                          type: 'TEXT',     label: 'Titre de section',          section: 'collections', order: 1 },
      { key: 'collections.image_automne_hiver',    value: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90',    type: 'IMAGE',    label: 'Image Automne / Hiver',     section: 'collections', order: 2 },
      { key: 'collections.image_ete',              value: '/onassis.PNG',                                                               type: 'IMAGE',    label: 'Image Printemps / Été',     section: 'collections', order: 3 },
      { key: 'collections.image_signature',        value: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=90',   type: 'IMAGE',    label: 'Image Signature',           section: 'collections', order: 4 },
      { key: 'collections.image_edition_limitee',  value: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=90',   type: 'IMAGE',    label: 'Image Édition Limitée',     section: 'collections', order: 5 },
      // Histoire
      { key: 'histoire.overline',          value: 'La maison',                                                                                                                                           type: 'TEXT',     label: 'Sur-titre',                    section: 'histoire', order: 0 },
      { key: 'histoire.title',             value: 'Histoire',                                                                                                                                            type: 'TEXT',     label: 'Titre principal',              section: 'histoire', order: 1 },
      { key: 'histoire.image',             value: '',                                                                                                                                                    type: 'IMAGE',    label: 'Image principale (optionnelle)', section: 'histoire', order: 2 },
      { key: 'histoire.quote',             value: '',                                                                                                                                                    type: 'TEXT',     label: 'Citation (optionnelle)',        section: 'histoire', order: 3 },
      { key: 'histoire.section1_number',   value: '01',                                                                                                                                                  type: 'TEXT',     label: 'Section 1 — Numéro',           section: 'histoire', order: 4 },
      { key: 'histoire.section1_label',    value: 'Origine',                                                                                                                                             type: 'TEXT',     label: 'Section 1 — Étiquette',        section: 'histoire', order: 5 },
      { key: 'histoire.section1_title',    value: "L'outrenoir",                                                                                                                                         type: 'TEXT',     label: 'Section 1 — Titre',            section: 'histoire', order: 6 },
      { key: 'histoire.section1_content',  value: "Le nom vient de Pierre Soulages — peintre français, l'un des plus grands. Dans ses toiles, Soulages découvre que le noir n'est pas une couleur mais une surface. Il capte, réfléchit, transforme la lumière. Il l'appelle l'outrenoir : au-delà du noir.\n\nC'est depuis ce territoire que la maison opère. Pas un noir uniforme, pas une absence — mais un noir vivant, multiple, qui change selon la matière, la coupe, le corps qui le porte.",                                                    type: 'RICHTEXT', label: 'Section 1 — Contenu',          section: 'histoire', order: 7 },
      { key: 'histoire.section2_number',   value: '02',                                                                                                                                                  type: 'TEXT',     label: 'Section 2 — Numéro',           section: 'histoire', order: 8 },
      { key: 'histoire.section2_label',    value: 'Fondation',                                                                                                                                           type: 'TEXT',     label: 'Section 2 — Étiquette',        section: 'histoire', order: 9 },
      { key: 'histoire.section2_title',    value: 'Paris, fin 2023',                                                                                                                                     type: 'TEXT',     label: 'Section 2 — Titre',            section: 'histoire', order: 10 },
      { key: 'histoire.section2_content',  value: "OUTRENOIR est fondée à Paris fin 2023 par Aristote Luciani. La direction créative repose sur un constat simple : la mode contemporaine a perdu sa tension. Elle s'est ramollie dans l'excès décoratif ou dans la sobriété sans chair.\n\nOUTRENOIR cherche l'entre-deux. Des vêtements qui ont une présence physique — des objets textiles pensés comme des sculptures portées.\n\nLa marque naît à la frontière entre couture et prêt-à-porter, entre underground et luxe silencieux. Elle n'appartient pas à une catégorie. Elle construit la sienne.", type: 'RICHTEXT', label: 'Section 2 — Contenu',          section: 'histoire', order: 11 },
      { key: 'histoire.section3_number',   value: '03',                                                                                                                                                  type: 'TEXT',     label: 'Section 3 — Numéro',           section: 'histoire', order: 12 },
      { key: 'histoire.section3_label',    value: 'Esthétique',                                                                                                                                          type: 'TEXT',     label: 'Section 3 — Étiquette',        section: 'histoire', order: 13 },
      { key: 'histoire.section3_title',    value: 'Structured silence.',                                                                                                                                 type: 'TEXT',     label: 'Section 3 — Titre',            section: 'histoire', order: 14 },
      { key: 'histoire.section3_content',  value: "Les silhouettes sont structurées. Les coupes, architecturales. Le volume est contrôlé, jamais accidentel.\n\nL'influence de l'Art déco et de la modernité radicale traverse chaque pièce — une géométrie discrète, une rigueur dans le détail. Les matières sont choisies pour leur comportement face à la lumière : ce qui absorbe, ce qui révèle, ce qui crée une surface habitée.\n\nLa tension est centrale. Un tee-shirt barbelés n'est pas un tee-shirt imprimé — c'est une position. Un denim flare texturé n'est pas un jean — c'est une silhouette affirmée. Le vêtement comme objet, entre fonction et présence.",                          type: 'RICHTEXT', label: 'Section 3 — Contenu',          section: 'histoire', order: 15 },
      { key: 'histoire.section4_number',   value: '04',                                                                                                                                                  type: 'TEXT',     label: 'Section 4 — Numéro',           section: 'histoire', order: 16 },
      { key: 'histoire.section4_label',    value: 'Présence',                                                                                                                                            type: 'TEXT',     label: 'Section 4 — Étiquette',        section: 'histoire', order: 17 },
      { key: 'histoire.section4_title',    value: 'Scène & vêtement',                                                                                                                                    type: 'TEXT',     label: 'Section 4 — Titre',            section: 'histoire', order: 18 },
      { key: 'histoire.section4_content',  value: "Dès ses premiers mois, OUTRENOIR s'est imposé dans des espaces où la présence physique compte — scènes, performances, moments qui demandent un vêtement qui tient debout seul.\n\nPas de communication forcée. Une présence discrète, organique, qui s'installe dans les interstices de la culture contemporaine.",                                                                                                                                                                                                                                                                               type: 'RICHTEXT', label: 'Section 4 — Contenu',          section: 'histoire', order: 19 },
      { key: 'histoire.contact_email',     value: 'contact@outrenoir.eu',                                                                                                                                type: 'TEXT',     label: 'Email de contact',             section: 'histoire', order: 20 },
      { key: 'histoire.contact_social',    value: '@0utrenoir',                                                                                                                                          type: 'TEXT',     label: 'Compte social',                section: 'histoire', order: 21 },
      { key: 'histoire.cta_label',         value: 'Explorer la collection',                                                                                                                              type: 'TEXT',     label: 'Bouton CTA — texte',           section: 'histoire', order: 22 },
      { key: 'histoire.cta_href',          value: '/boutique',                                                                                                                                           type: 'URL',      label: 'Bouton CTA — lien',            section: 'histoire', order: 23 },
      // Manifeste
      { key: 'manifeste.overline', value: 'Manifeste',                                                                                                   type: 'TEXT',     label: 'Sur-titre',                 section: 'manifeste',   order: 0 },
      { key: 'manifeste.quote',    value: "Le noir n'est pas une absence. C'est une présence active — une matière de lumière qui change selon la surface, la coupe, l'angle du corps qui le porte.", type: 'RICHTEXT', label: 'Citation', section: 'manifeste', order: 1 },
      { key: 'manifeste.author',   value: 'OUTRENOIR — Paris, 2023',                                                                                     type: 'TEXT',     label: 'Auteur / Date',             section: 'manifeste',   order: 2 },
    ],
  });
  console.log('✓ Contenu CMS créé');

  console.log('\n✅ Seed OUTRENOIR terminé avec succès !');
  console.log('─────────────────────────────────────────────');
  console.log('👤 Admin :  admin@outrenoir.eu / Admin@Outrenoir2024!');
  console.log('👤 Client : client@outrenoir.eu / Password123!');
  console.log('─────────────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });