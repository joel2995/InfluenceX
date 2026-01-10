import { encryptReputationSignal } from "@/lib/inco"

export async function submitReputation({
  wallet,
  influence,
  trust,
}: {
  wallet: `0x${string}`
  influence: number
  trust: number
}) {
  console.log("RAW influence:", influence)
  console.log("RAW trust:", trust)

  const encryptedInfluence = await encryptReputationSignal({
    value: BigInt(influence),
    userAddress: wallet,
    dappAddress: wallet, // OK for now
  })

  const encryptedTrust = await encryptReputationSignal({
    value: BigInt(trust),
    userAddress: wallet,
    dappAddress: wallet,
  })

  console.log("ENCRYPTED influence:", encryptedInfluence)
  console.log("ENCRYPTED trust:", encryptedTrust)

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/reputation/update`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wallet,
        encryptedInfluence,
        encryptedTrust,
      }),
    }
  )

  return res.json()
}
