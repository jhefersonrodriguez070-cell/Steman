
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Product, initialProducts } from '@/lib/data';

interface ProductsContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  getProductById: (productId: string) => Product | undefined;
  deductStock: (productId: string, quantity: number) => boolean;
}

export const ProductsContext = createContext<ProductsContextType>({
  products: [],
  addProduct: () => {},
  updateProduct: () => {},
  deleteProduct: () => {},
  getProductById: () => undefined,
  deductStock: () => false,
});

interface ProductsProviderProps {
  children: ReactNode;
}

export const ProductsProvider = ({ children }: ProductsProviderProps) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const savedProducts = localStorage.getItem('products-catalog');
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts));
      } else {
        setProducts(initialProducts);
      }
    } catch (error) {
      console.error("Failed to parse products from localStorage", error);
      setProducts(initialProducts);
    }
  }, []);
  
  useEffect(() => {
    try {
        localStorage.setItem('products-catalog', JSON.stringify(products));
    } catch (error) {
        console.error("Failed to save products to localStorage", error);
    }
  }, [products]);


  const addProduct = (product: Product) => {
    setProducts(prevProducts => [product, ...prevProducts]);
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prevProducts =>
      prevProducts.map(product => (product.id === updatedProduct.id ? updatedProduct : product))
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts(prevProducts => prevProducts.filter(product => product.id !== productId));
  };

  const getProductById = (productId: string) => {
    // Also check for numeric part if full ID with prefix is not found
    return products.find(product => product.id === productId || product.id.split('-')[1] === productId);
  }
  
  const deductStock = (productId: string, quantity: number): boolean => {
    const product = getProductById(productId);
    if (!product || product.stock < quantity) {
      return false; // Not enough stock or product not found
    }

    const updatedProduct = { ...product, stock: product.stock - quantity };
    updateProduct(updatedProduct);
    return true;
  }


  return (
    <ProductsContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, getProductById, deductStock }}>
      {children}
    </ProductsContext.Provider>
  );
};

export type { Product };
