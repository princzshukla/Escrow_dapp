import { useMemo, useState } from "react";
import {
  ConnectionProvider,
  WalletProvider,
  useAnchorWallet,
  useConnection,
} from "@solana/wallet-adapter-react";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from "@solana/wallet-adapter-wallets";
import { AnchorProvider, Program, BN } from "@coral-xyz/anchor";
import {
  PublicKey,
  SystemProgram,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { IDL } from "./idl";
import "@solana/wallet-adapter-react-ui/styles.css";
import "./App.css";

const PROGRAM_ID = new PublicKey("2TbgVPnBSLMiRnzFRNaPWpc14uL2mYc6Yq2miqmL2DRN");
const ESCROW_SEED = Buffer.from("escrow");
const VAULT_SEED = Buffer.from("vault");

// ── helpers ──────────────────────────────────────────────────────────────────

function getEscrowPDA(maker: PublicKey) {
  return PublicKey.findProgramAddressSync([ESCROW_SEED, maker.toBuffer()], PROGRAM_ID);
}

function getVaultPDA(escrow: PublicKey) {
  return PublicKey.findProgramAddressSync([VAULT_SEED, escrow.toBuffer()], PROGRAM_ID);
}

// ── inner app ─────────────────────────────────────────────────────────────────

function EscrowApp() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();

  const [tab, setTab] = useState<"initialize" | "exchange" | "cancel">("initialize");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; msg: string }>({ type: "idle", msg: "" });

  // initialize form
  const [mintA, setMintA] = useState("");
  const [mintB, setMintB] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [receiveAmount, setReceiveAmount] = useState("");

  // exchange form
  const [exMakerAddr, setExMakerAddr] = useState("");
  const [exMintA, setExMintA] = useState("");
  const [exMintB, setExMintB] = useState("");

  // cancel form
  const [cancelMintA, setCancelMintA] = useState("");

  const program = useMemo(() => {
    if (!wallet) return null;
    const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
    return new Program(IDL as any, provider);
  }, [wallet, connection]);

  function setLoading(msg: string) { setStatus({ type: "loading", msg }); }
  function setSuccess(msg: string) { setStatus({ type: "success", msg }); }
  function setError(msg: string) { setStatus({ type: "error", msg }); }

  // ── initialize ──────────────────────────────────────────────────────────────
  async function handleInitialize() {
    if (!program || !wallet) return setError("Connect your wallet first.");
    try {
      setLoading("Sending initialize transaction…");
      const mintAPk = new PublicKey(mintA);
      const mintBPk = new PublicKey(mintB);
      const maker = wallet.publicKey;

      const [escrowPDA] = getEscrowPDA(maker);
      const [vaultPDA] = getVaultPDA(escrowPDA);
      const makerAtaA = getAssociatedTokenAddressSync(mintAPk, maker);

      const tx = await (program.methods as any)
        .initialize(new BN(depositAmount), new BN(receiveAmount))
        .accounts({
          maker,
          mintA: mintAPk,
          mintB: mintBPk,
          makerAtaA,
          escrow: escrowPDA,
          vault: vaultPDA,
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setSuccess(`Escrow created! Tx: ${tx}`);
    } catch (e: any) {
      setError(e.message ?? "Transaction failed");
    }
  }

  // ── exchange ────────────────────────────────────────────────────────────────
  async function handleExchange() {
    if (!program || !wallet) return setError("Connect your wallet first.");
    try {
      setLoading("Sending exchange transaction…");
      const makerPk = new PublicKey(exMakerAddr);
      const mintAPk = new PublicKey(exMintA);
      const mintBPk = new PublicKey(exMintB);
      const taker = wallet.publicKey;

      const [escrowPDA] = getEscrowPDA(makerPk);
      const [vaultPDA] = getVaultPDA(escrowPDA);

      const takerAtaA = getAssociatedTokenAddressSync(mintAPk, taker);
      const takerAtaB = getAssociatedTokenAddressSync(mintBPk, taker);
      const makerAtaB = getAssociatedTokenAddressSync(mintBPk, makerPk);

      const tx = await (program.methods as any)
        .exchange()
        .accounts({
          taker,
          maker: makerPk,
          mintA: mintAPk,
          mintB: mintBPk,
          takerAtaA,
          takerAtaB,
          makerAtaB,
          escrow: escrowPDA,
          vault: vaultPDA,
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setSuccess(`Exchange complete! Tx: ${tx}`);
    } catch (e: any) {
      setError(e.message ?? "Transaction failed");
    }
  }

  // ── cancel ──────────────────────────────────────────────────────────────────
  async function handleCancel() {
    if (!program || !wallet) return setError("Connect your wallet first.");
    try {
      setLoading("Sending cancel transaction…");
      const mintAPk = new PublicKey(cancelMintA);
      const maker = wallet.publicKey;

      const [escrowPDA] = getEscrowPDA(maker);
      const [vaultPDA] = getVaultPDA(escrowPDA);
      const makerAtaA = getAssociatedTokenAddressSync(mintAPk, maker);

      const tx = await (program.methods as any)
        .cancel()
        .accounts({
          maker,
          mintA: mintAPk,
          makerAtaA,
          escrow: escrowPDA,
          vault: vaultPDA,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setSuccess(`Escrow cancelled! Tx: ${tx}`);
    } catch (e: any) {
      setError(e.message ?? "Transaction failed");
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon">⇄</span>
            <span className="brand-name">Escrow dApp</span>
          </div>
          <WalletMultiButton />
        </div>
      </header>

      <main className="main">
        <div className="card">
          <div className="tabs">
            {(["initialize", "exchange", "cancel"] as const).map((t) => (
              <button
                key={t}
                className={`tab ${tab === t ? "tab-active" : ""}`}
                onClick={() => { setTab(t); setStatus({ type: "idle", msg: "" }); }}
              >
                {t === "initialize" && "🔒 Initialize"}
                {t === "exchange" && "⇄ Exchange"}
                {t === "cancel" && "✕ Cancel"}
              </button>
            ))}
          </div>

          <div className="form">
            {tab === "initialize" && (
              <>
                <p className="form-desc">Create a new escrow — deposit token A and specify how much token B you want in return.</p>
                <label>Mint A address <span className="hint">(token you're depositing)</span></label>
                <input placeholder="Enter mint A public key" value={mintA} onChange={e => setMintA(e.target.value)} />
                <label>Mint B address <span className="hint">(token you want)</span></label>
                <input placeholder="Enter mint B public key" value={mintB} onChange={e => setMintB(e.target.value)} />
                <label>Deposit amount <span className="hint">(in lamports / raw units)</span></label>
                <input type="number" placeholder="e.g. 1000000" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} />
                <label>Receive amount <span className="hint">(in lamports / raw units)</span></label>
                <input type="number" placeholder="e.g. 500000" value={receiveAmount} onChange={e => setReceiveAmount(e.target.value)} />
                <button className="btn-primary" onClick={handleInitialize} disabled={status.type === "loading"}>
                  {status.type === "loading" ? "Processing…" : "Initialize escrow"}
                </button>
              </>
            )}

            {tab === "exchange" && (
              <>
                <p className="form-desc">Fill an existing escrow — send token B and receive token A from the vault.</p>
                <label>Maker address <span className="hint">(who created the escrow)</span></label>
                <input placeholder="Enter maker's public key" value={exMakerAddr} onChange={e => setExMakerAddr(e.target.value)} />
                <label>Mint A address <span className="hint">(token in the vault)</span></label>
                <input placeholder="Enter mint A public key" value={exMintA} onChange={e => setExMintA(e.target.value)} />
                <label>Mint B address <span className="hint">(token you're sending)</span></label>
                <input placeholder="Enter mint B public key" value={exMintB} onChange={e => setExMintB(e.target.value)} />
                <button className="btn-primary" onClick={handleExchange} disabled={status.type === "loading"}>
                  {status.type === "loading" ? "Processing…" : "Execute exchange"}
                </button>
              </>
            )}

            {tab === "cancel" && (
              <>
                <p className="form-desc">Cancel your escrow — reclaim your deposited token A and close the vault.</p>
                <label>Mint A address <span className="hint">(token you deposited)</span></label>
                <input placeholder="Enter mint A public key" value={cancelMintA} onChange={e => setCancelMintA(e.target.value)} />
                <button className="btn-danger" onClick={handleCancel} disabled={status.type === "loading"}>
                  {status.type === "loading" ? "Processing…" : "Cancel escrow"}
                </button>
              </>
            )}

            {status.type !== "idle" && (
              <div className={`status status-${status.type}`}>
                {status.type === "loading" && <span className="spinner" />}
                <span>{status.msg}</span>
              </div>
            )}
          </div>
        </div>

        <div className="info-grid">
          <div className="info-card">
            <div className="info-label">Program ID</div>
            <div className="info-value mono">{PROGRAM_ID.toBase58().slice(0, 20)}…</div>
          </div>
          <div className="info-card">
            <div className="info-label">Network</div>
            <div className="info-value">Localnet</div>
          </div>
          <div className="info-card">
            <div className="info-label">Wallet</div>
            <div className="info-value mono">
              {wallet ? wallet.publicKey.toBase58().slice(0, 16) + "…" : "Not connected"}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ── root with providers ───────────────────────────────────────────────────────

export default function App() {
  const endpoint = "http://127.0.0.1:8899";
  const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <EscrowApp />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
