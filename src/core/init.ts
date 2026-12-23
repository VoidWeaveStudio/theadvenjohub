// src/core/init.ts
import { testConnection } from "@/core/blockchain/solana";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set and at least 32 characters long");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

if (!process.env.SOLANA_RPC_PRIVATE) {
  throw new Error("SOLANA_RPC_PRIVATE must be set (server and browser RPC calls both go through it)");
}

if (typeof window === "undefined" && process.env.NODE_ENV === "development" && process.env.NEXT_DEV_RPC_PROBE === "1") {
  testConnection().then((ok) => {
    if (!ok) {
      console.warn("⚠️ Solana RPC connection failed. Check SOLANA_RPC_PRIVATE in .env");
    }
  });  
}
