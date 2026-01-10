// src/lib/inco.ts

/**
 * INCO client-side encryption helper for HEXORA
 *
 * - Runs ONLY in the browser
 * - Encrypts reputation signals before they hit the backend
 * - Backend never sees raw values
 * - Uses INCO Lightning (devnet) on Base Sepolia
 */

import { Lightning } from "@inco/js/lite";
import { handleTypes } from "@inco/js";
import { baseSepolia } from "viem/chains";

type EthAddress = `0x${string}`;

/**
 * Get INCO Lightning config
 * Using devnet + Base Sepolia as per INCO docs
 */
async function getInco() {
  return Lightning.latest("devnet", baseSepolia.id);
}

/**
 * Encrypt a numeric reputation signal (uint256)
 */
export async function encryptReputationSignal({
  value,
  userAddress,
  dappAddress,
}: {
  value: bigint;
  userAddress: EthAddress;
  dappAddress: EthAddress;
}): Promise<`0x${string}`> {
  // Ensure client-side execution
  if (typeof window === "undefined") {
    throw new Error("INCO encryption must run in the browser");
  }

  const inco = await getInco();

  const encrypted = await inco.encrypt(value, {
    accountAddress: userAddress,
    dappAddress,
    handleType: handleTypes.euint256,
  });

  return encrypted as `0x${string}`;
}
