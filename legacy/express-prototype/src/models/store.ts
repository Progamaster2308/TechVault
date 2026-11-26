import bcrypt from 'bcryptjs';

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  category: number;
  description: string;
  price: string;
  is_active: boolean;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  passwordHash: string;
  // Campos extras elegidos: telefono y matricula
  telefono: string;
  matricula: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string;
}

// Serializer output format: NEVER includes password or passwordHash
export interface UserSafeSerializer {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  telefono: string;
  matricula: string;
  is_active: boolean;
  is_staff: boolean;
}

export class Store {
  private static instance: Store;

  public categories: Category[] = [];
  public products: Product[] = [];
  public users: User[] = [];
  private nextCategoryId = 1;
  private nextProductId = 1;
  private nextUserId = 1;

  private constructor() {
    this.seed();
  }

  public static getInstance(): Store {
    if (!Store.instance) {
      Store.instance = new Store();
    }
    return Store.instance;
  }

  // Sanitizes a User model for API serialization (CRITICAL SECURITY FIX: Password hash is NEVER returned)
  public serializeUser(user: User): UserSafeSerializer {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      telefono: user.telefono,
      matricula: user.matricula,
      is_active: user.is_active,
      is_staff: user.is_staff
    };
  }

  private seed(): void {
    // Hash for default passwords
    const adminPassHash = bcrypt.hashSync('admin123', 10);
    const userPassHash = bcrypt.hashSync('progamaster', 10);
    const standardPassHash = bcrypt.hashSync('cliente2024', 10);

    // Seed Users with extra fields: telefono & matricula
    this.users.push({
      id: this.nextUserId++,
      username: 'admin',
      email: 'admin@techvault.com',
      first_name: 'Brian',
      last_name: 'De Jesús',
      passwordHash: adminPassHash,
      telefono: '+52 55 1234 5678',
      matricula: 'TECH-ADM-001',
      is_active: true,
      is_staff: true,
      is_superuser: true,
      date_joined: new Date().toISOString()
    });

    this.users.push({
      id: this.nextUserId++,
      username: 'progamaster',
      email: 'progamaster@techvault.com',
      first_name: 'Master',
      last_name: 'Developer',
      passwordHash: userPassHash,
      telefono: '+52 81 9876 5432',
      matricula: 'TECH-DEV-042',
      is_active: true,
      is_staff: true,
      is_superuser: false,
      date_joined: new Date().toISOString()
    });

    this.users.push({
      id: this.nextUserId++,
      username: 'carlos_lopez',
      email: 'carlos.lopez@techvault.com',
      first_name: 'Carlos',
      last_name: 'López',
      passwordHash: standardPassHash,
      telefono: '+52 33 5555 8899',
      matricula: 'TECH-CLI-105',
      is_active: true,
      is_staff: false,
      is_superuser: false,
      date_joined: new Date().toISOString()
    });

    // Seed Categories for TechVault
    const electronica = this.createCategory('Electronica');
    const accesorios = this.createCategory('Accesorios & Periféricos');
    const componentes = this.createCategory('Componentes PC');
    this.createCategory('General');

    // Seed Products
    this.createProduct({
      name: 'Laptop Gamer Nitro RTX 4070',
      category: electronica.id,
      description: 'Laptop para renderizado 3D y gaming extremo, pantalla 16" QHD 165Hz',
      price: '1399.99',
      is_active: true
    });

    this.createProduct({
      name: 'Smartphone Pro Max 5G',
      category: electronica.id,
      description: 'Terminal móvil de última generación con procesador de 3nm y cámara 200MP',
      price: '949.50',
      is_active: true
    });

    this.createProduct({
      name: 'Teclado Mecánico Inalámbrico RGB',
      category: accesorios.id,
      description: 'Switches ópticos intercambiables, estructura de aluminio y conectividad triple',
      price: '89.99',
      is_active: true
    });

    this.createProduct({
      name: 'SSD NVMe PCIe 4.0 2TB',
      category: componentes.id,
      description: 'Disco de estado sólido de ultra alta velocidad hasta 7450 MB/s',
      price: '159.00',
      is_active: true
    });
  }

  public createCategory(name: string): Category {
    const category: Category = {
      id: this.nextCategoryId++,
      name
    };
    this.categories.push(category);
    this.categories.sort((a, b) => a.name.localeCompare(b.name));
    return category;
  }

  public getCategory(id: number): Category | undefined {
    return this.categories.find(c => c.id === id);
  }

  public updateCategory(id: number, data: Partial<Category>): Category | null {
    const category = this.getCategory(id);
    if (!category) return null;
    if (data.name !== undefined) category.name = data.name;
    this.categories.sort((a, b) => a.name.localeCompare(b.name));
    return category;
  }

  public deleteCategory(id: number): boolean {
    const index = this.categories.findIndex(c => c.id === id);
    if (index === -1) return false;
    this.categories.splice(index, 1);
    return true;
  }

  public createProduct(data: {
    name: string;
    category?: number;
    description?: string;
    price: string | number;
    is_active?: boolean;
  }): Product {
    let categoryId = data.category;
    if (!categoryId) {
      let defaultCat = this.categories.find(c => c.name.toLowerCase() === 'general');
      if (!defaultCat) {
        defaultCat = this.createCategory('General');
      }
      categoryId = defaultCat.id;
    }

    const priceFormatted = typeof data.price === 'number' ? data.price.toFixed(2) : parseFloat(data.price || '0').toFixed(2);

    const product: Product = {
      id: this.nextProductId++,
      name: data.name,
      category: categoryId,
      description: data.description || '',
      price: priceFormatted,
      is_active: data.is_active !== undefined ? data.is_active : true
    };

    this.products.push(product);
    this.products.sort((a, b) => a.name.localeCompare(b.name));
    return product;
  }

  public getProduct(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  public updateProduct(id: number, data: Partial<{
    name: string;
    category: number;
    description: string;
    price: string | number;
    is_active: boolean;
  }>): Product | null {
    const product = this.getProduct(id);
    if (!product) return null;

    if (data.name !== undefined) product.name = data.name;
    if (data.category !== undefined) product.category = data.category;
    if (data.description !== undefined) product.description = data.description;
    if (data.price !== undefined) {
      product.price = typeof data.price === 'number' ? data.price.toFixed(2) : parseFloat(data.price || '0').toFixed(2);
    }
    if (data.is_active !== undefined) product.is_active = data.is_active;

    this.products.sort((a, b) => a.name.localeCompare(b.name));
    return product;
  }

  public deleteProduct(id: number): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;
    this.products.splice(index, 1);
    return true;
  }

  public findUserById(id: number): User | undefined {
    return this.users.find(u => u.id === id);
  }

  public findUserByLogin(login: string): User | undefined {
    const normalized = login.trim().toLowerCase();
    return this.users.find(u => u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized);
  }

  public createUser(data: {
    username: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    telefono?: string;
    matricula?: string;
    is_active?: boolean;
    is_staff?: boolean;
    is_superuser?: boolean;
  }): User {
    const passwordHash = bcrypt.hashSync(data.password, 10);
    const user: User = {
      id: this.nextUserId++,
      username: data.username.trim(),
      email: data.email.trim().toLowerCase(),
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      passwordHash,
      telefono: data.telefono || '',
      matricula: data.matricula || '',
      is_active: data.is_active !== undefined ? data.is_active : true,
      is_staff: data.is_staff !== undefined ? data.is_staff : false,
      is_superuser: data.is_superuser !== undefined ? data.is_superuser : false,
      date_joined: new Date().toISOString()
    };
    this.users.push(user);
    return user;
  }

  // CRITICAL SECURITY FIX:
  // When updating a user, ONLY update password if "password" is provided in data.
  // NEVER replace password with the requesting admin's password!
  public updateUser(id: number, data: Partial<{
    username: string;
    email: string;
    password?: string;
    first_name: string;
    last_name: string;
    telefono: string;
    matricula: string;
    is_active: boolean;
    is_staff: boolean;
    is_superuser: boolean;
  }>): User | null {
    const user = this.findUserById(id);
    if (!user) return null;

    if (data.username !== undefined && data.username.trim()) user.username = data.username.trim();
    if (data.email !== undefined && data.email.trim()) user.email = data.email.trim().toLowerCase();
    if (data.first_name !== undefined) user.first_name = data.first_name;
    if (data.last_name !== undefined) user.last_name = data.last_name;
    if (data.telefono !== undefined) user.telefono = data.telefono;
    if (data.matricula !== undefined) user.matricula = data.matricula;
    if (data.is_active !== undefined) user.is_active = data.is_active;
    if (data.is_staff !== undefined) user.is_staff = data.is_staff;
    if (data.is_superuser !== undefined) user.is_superuser = data.is_superuser;

    // Secure password update: only update if explicitly provided and non-empty
    if (data.password && typeof data.password === 'string' && data.password.trim().length > 0) {
      user.passwordHash = bcrypt.hashSync(data.password.trim(), 10);
    }

    return user;
  }

  public deleteUser(id: number): boolean {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return false;
    this.users.splice(index, 1);
    return true;
  }
}

export const store = Store.getInstance();
