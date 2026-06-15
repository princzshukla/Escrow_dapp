export const IDL = {
  address: "2TbgVPnBSLMiRnzFRNaPWpc14uL2mYc6Yq2miqmL2DRN",
  metadata: { name: "escrow_dapp", version: "0.1.0", spec: "0.1.0" },
  instructions: [
    {
      name: "initialize",
      accounts: [
        { name: "maker", writable: true, signer: true },
        { name: "mintA" },
        { name: "mintB" },
        { name: "makerAtaA", writable: true },
        { name: "escrow", writable: true },
        { name: "vault", writable: true },
        { name: "tokenProgram" },
        { name: "associatedTokenProgram" },
        { name: "systemProgram" },
      ],
      args: [
        { name: "depositAmount", type: "u64" },
        { name: "receiveAmount", type: "u64" },
      ],
    },
    {
      name: "exchange",
      accounts: [
        { name: "taker", writable: true, signer: true },
        { name: "maker", writable: true },
        { name: "mintA" },
        { name: "mintB" },
        { name: "takerAtaB", writable: true },
        { name: "takerAtaA", writable: true },
        { name: "makerAtaB", writable: true },
        { name: "escrow", writable: true },
        { name: "vault", writable: true },
        { name: "tokenProgram" },
        { name: "associatedTokenProgram" },
        { name: "systemProgram" },
      ],
      args: [],
    },
    {
      name: "cancel",
      accounts: [
        { name: "maker", writable: true, signer: true },
        { name: "mintA" },
        { name: "makerAtaA", writable: true },
        { name: "escrow", writable: true },
        { name: "vault", writable: true },
        { name: "tokenProgram" },
        { name: "systemProgram" },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "Escrow",
      discriminator: [31, 213, 123, 187, 186, 22, 218, 155],
    },
  ],
  types: [
    {
      name: "Escrow",
      type: {
        kind: "struct",
        fields: [
          { name: "maker", type: "publicKey" },
          { name: "mintA", type: "publicKey" },
          { name: "mintB", type: "publicKey" },
          { name: "receiveAmount", type: "u64" },
          { name: "bump", type: "u8" },
        ],
      },
    },
  ],
} as const;
