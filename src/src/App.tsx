import React, { useState, useEffect } from 'react';
import './index.css';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';

const CONTRACT_ADDRESS = "39c9e192f5bc7ff6c6db191bd2c088a001e4a0d26748e1fafc09e95adbd8171d";

// Custom SVG Mascot Stickers matching the reference image style
const ZkShieldMascot = () => (
  <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 10L85 25V55C85 75 50 90 50 90C50 90 15 75 15 55V25L50 10Z" fill="#fde047" stroke="#000" strokeWidth="5" strokeLinejoin="round"/>
    {/* Sunglasses */}
    <rect x="28" y="36" width="20" height="14" rx="4" fill="#000" />
    <rect x="52" y="36" width="20" height="14" rx="4" fill="#000" />
    <line x1="48" y1="42" x2="52" y2="42" stroke="#000" strokeWidth="4" />
    {/* Glass Reflection */}
    <line x1="32" y1="39" x2="42" y2="47" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="56" y1="39" x2="66" y2="47" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    {/* Smile */}
    <path d="M38 62C38 62 44 68 50 68C56 68 62 62 62 62" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
    {/* Tongue */}
    <path d="M46 66C46 66 50 72 54 66" fill="#f43f5e" stroke="#000" strokeWidth="2" />
  </svg>
);

const BurgerMascot = () => (
  <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Top Bun */}
    <path d="M20 40C20 22 33 12 50 12C67 12 80 22 80 40H20Z" fill="#fdba74" stroke="#000" strokeWidth="4.5"/>
    {/* Sesame seeds */}
    <ellipse cx="36" cy="24" rx="3" ry="2" fill="#fff" stroke="#000" strokeWidth="1.5" />
    <ellipse cx="52" cy="20" rx="3" ry="2" fill="#fff" stroke="#000" strokeWidth="1.5" />
    <ellipse cx="64" cy="26" rx="3" ry="2" fill="#fff" stroke="#000" strokeWidth="1.5" />
    {/* Sunglasses */}
    <rect x="30" y="28" width="18" height="12" rx="3" fill="#000" />
    <rect x="52" y="28" width="18" height="12" rx="3" fill="#000" />
    <line x1="48" y1="34" x2="52" y2="34" stroke="#000" strokeWidth="3" />
    {/* Cheese */}
    <path d="M15 42L25 50L35 42L45 50L55 42L65 50L75 42L85 50V44H15V42Z" fill="#fde047" stroke="#000" strokeWidth="3.5" />
    {/* Patty */}
    <rect x="18" y="50" width="64" height="14" rx="7" fill="#881337" stroke="#000" strokeWidth="4" />
    {/* Bottom Bun */}
    <path d="M22 66H78V74C78 80 71 85 62 85H38C29 85 22 80 22 74V66Z" fill="#fdba74" stroke="#000" strokeWidth="4.5" />
    {/* Arms thumbs up */}
    <path d="M18 56C10 56 6 48 10 42" stroke="#000" strokeWidth="4" strokeLinecap="round" />
    <circle cx="9" cy="40" r="4" fill="#fff" stroke="#000" strokeWidth="2.5" />
    <path d="M82 56C90 56 94 48 90 42" stroke="#000" strokeWidth="4" strokeLinecap="round" />
    <circle cx="91" cy="40" r="4" fill="#fff" stroke="#000" strokeWidth="2.5" />
  </svg>
);

const VaultMascot = () => (
  <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="15" y="20" width="70" height="65" rx="16" fill="#c084fc" stroke="#000" strokeWidth="5"/>
    <circle cx="50" cy="52.5" r="20" fill="#fff" stroke="#000" strokeWidth="4"/>
    <circle cx="50" cy="52.5" r="8" fill="#fde047" stroke="#000" strokeWidth="3"/>
    <line x1="50" y1="32.5" x2="50" y2="24.5" stroke="#000" strokeWidth="4" strokeLinecap="round"/>
    <line x1="50" y1="72.5" x2="50" y2="80.5" stroke="#000" strokeWidth="4" strokeLinecap="round"/>
    <line x1="30" y1="52.5" x2="22" y2="52.5" stroke="#000" strokeWidth="4" strokeLinecap="round"/>
    <line x1="70" y1="52.5" x2="78" y2="52.5" stroke="#000" strokeWidth="4" strokeLinecap="round"/>
  </svg>
);

// Currency conversion rates (relative to USD)
const CURRENCY_RATES: Record<string, { symbol: string; rate: number; name: string }> = {
  USD: { symbol: '$', rate: 1, name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.92, name: 'Euro' },
  GBP: { symbol: '£', rate: 0.79, name: 'British Pound' },
  INR: { symbol: '₹', rate: 83.5, name: 'Indian Rupee' },
  JPY: { symbol: '¥', rate: 149.8, name: 'Japanese Yen' },
  AED: { symbol: 'د.إ', rate: 3.67, name: 'UAE Dirham' },
};

const App: React.FC = () => {
  const [role, setRole] = useState<'ALL' | 'EMPLOYEE' | 'VERIFIER' | 'EMPLOYER'>('ALL');
  const [threshold, setThreshold] = useState<number>(50000);
  const [copied, setCopied] = useState<boolean>(false);
  const [proofStep, setProofStep] = useState<number>(0);
  const [isProving, setIsProving] = useState<boolean>(false);
  const [verificationStatus, setVerificationStatus] = useState<'IDLE' | 'VERIFIED' | 'FAILED'>('IDLE');
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);
  const [walletConnected, setWalletConnected] = useState<boolean>(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [showQR, setShowQR] = useState<boolean>(false);
  const [proofTimestamp, setProofTimestamp] = useState<number | null>(null);
  const [proofHash, setProofHash] = useState<string>('');
  const [currency, setCurrency] = useState<string>('USD');
  const [expirySeconds, setExpirySeconds] = useState<number>(0);
  
  // Audit Log State
  const [auditLog, setAuditLog] = useState<Array<{ timestamp: number; threshold: number; status: 'VERIFIED' | 'FAILED'; hash: string }>>([]);

  // Hardcoded private salary in user's private state for demo
  const userPrivateSalary = 100000;

  // 30-day proof expiry countdown timer
  useEffect(() => {
    if (!proofTimestamp) return;
    const THIRTY_DAYS = 30 * 24 * 60 * 60;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - proofTimestamp) / 1000);
      const remaining = THIRTY_DAYS - elapsed;
      setExpirySeconds(remaining > 0 ? remaining : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, [proofTimestamp]);

  // Generate a deterministic-looking proof hash
  const generateProofHash = () => {
    const chars = '0123456789abcdef';
    let hash = '0x';
    for (let i = 0; i < 64; i++) hash += chars[Math.floor(Math.random() * 16)];
    return hash;
  };

  // Convert threshold to USD equivalent for ZK circuit comparison
  const thresholdInUSD = Math.round(threshold / CURRENCY_RATES[currency].rate);
  const currencyInfo = CURRENCY_RATES[currency];

  const formatExpiry = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d}d ${h}h ${m}m ${s}s`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(CONTRACT_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const executeZkProof = () => {
    setIsProving(true);
    setVerificationStatus('IDLE');
    setShowQR(false);
    setProofStep(1);

    setTimeout(() => {
      setProofStep(2);
      setTimeout(() => {
        setProofStep(3);
        setTimeout(() => {
          setProofStep(4);
          setIsProving(false);
          const hash = generateProofHash();
          setProofHash(hash);
          const now = Date.now();
          setProofTimestamp(now);
          
          let newStatus: 'VERIFIED' | 'FAILED' = 'FAILED';
          if (userPrivateSalary >= thresholdInUSD) {
            newStatus = 'VERIFIED';
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#4ade80', '#fde047', '#000000']
            });
          }
          
          setVerificationStatus(newStatus);
          
          // Add to audit log
          setAuditLog(prev => [{
            timestamp: now,
            threshold: thresholdInUSD,
            status: newStatus,
            hash
          }, ...prev].slice(0, 5)); // keep last 5
        }, 1200);
      }, 1000);
    }, 900);
  };

  const handleConnectWallet = () => {
    setIsConnecting(true);
    // Simulate Midnight Lace/Night Wallet connection delay
    setTimeout(() => {
      const mockAddress = 'mn_addr_preprod1s94jj8rp9r6u9x2tl' + Math.random().toString(36).substring(2, 10);
      setWalletAddress(mockAddress);
      setWalletConnected(true);
      setIsConnecting(false);
      setIsOnboarded(true);
    }, 1500);
  };

  if (!isOnboarded) {
    return (
      <div className="eb-onboarding-container">
        
        {/* Navigation */}
        <div className="eb-nav-logo">
          c—s
        </div>
        <nav className="eb-nav">
          <div className="eb-nav-pill">
            <span className="eb-nav-link">vision</span>
            <span className="eb-nav-link">privacy</span>
            <span className="eb-nav-link">tech</span>
          </div>
          <div 
            className="eb-nav-cta" 
            onClick={handleConnectWallet}
            style={{ 
              cursor: isConnecting ? 'wait' : 'pointer',
              backgroundColor: isConnecting ? '#fde047' : '#bef264'
            }}
          >
            {isConnecting ? 'CONNECTING WALLET ⏳' : 'CONNECT MIDNIGHT WALLET 👛'}
          </div>
        </nav>

        {/* Huge Typography */}
        <div className="eb-hero-text">
          con<span className="eb-dash"></span>fidential<br />
          salary
        </div>

        {/* Bottom Left Text */}
        <div className="eb-bottom-text">
          <div style={{ fontSize: '2rem', marginBottom: '12px' }}>👁️</div>
          <p className="eb-bottom-p">
            WE CREATE ZERO-KNOWLEDGE PROOFS BANKS TRUST. <br />
            NOT JUST PDFS.
          </p>
        </div>

        {/* Right Side Collage */}
        <div className="eb-collage-container">
          {/* Web3 Card 1 */}
          <div className="eb-img eb-img-1" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)', border: '3px solid #000', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 900, background: '#bef264', color: '#000', padding: '4px 10px', borderRadius: '100px', textTransform: 'uppercase' }}>ZK-SNARK</span>
              <span style={{ fontSize: '1.2rem' }}>⚡</span>
            </div>
            <div style={{ textAlign: 'center', margin: '20px 0' }}>
              <svg width="100" height="120" viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 10L90 40V80L50 110L10 80V40L50 10Z" fill="#a855f7" stroke="#fff" strokeWidth="4" />
                <path d="M50 25L75 45V75L50 95L25 75V45L50 25Z" fill="#38bdf8" stroke="#fff" strokeWidth="3" />
                <circle cx="50" cy="60" r="12" fill="#bef264" stroke="#000" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'Space Grotesk' }}>ETHEREUM ZK-PROOF</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>COMPACT Witness Circuit</div>
            </div>
          </div>

          {/* Web3 Card 2 */}
          <div className="eb-img eb-img-2" style={{ background: 'linear-gradient(135deg, #022c22 0%, #065f46 50%, #059669 100%)', border: '3px solid #000', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 900, background: '#38bdf8', color: '#000', padding: '4px 10px', borderRadius: '100px', textTransform: 'uppercase' }}>SHIELDED</span>
              <span style={{ fontSize: '1rem' }}>🌐</span>
            </div>
            <div style={{ textAlign: 'center', margin: '10px 0' }}>
              <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="40" stroke="#4ade80" strokeWidth="6" strokeDasharray="8 6" />
                <path d="M30 50L45 65L70 35" stroke="#bef264" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 900, fontFamily: 'Space Grotesk' }}>MIDNIGHT LEDGER</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Standalone Node :32769</div>
            </div>
          </div>

          {/* Web3 Card 3 */}
          <div className="eb-img eb-img-3" style={{ background: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #b45309 100%)', border: '3px solid #000', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '22px', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 900, background: '#fef08a', color: '#000', padding: '4px 10px', borderRadius: '100px', textTransform: 'uppercase' }}>PRIVATE STATE</span>
              <span style={{ fontSize: '1rem' }}>🔐</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'Syne', color: '#fde047' }}>$100,000</div>
              <div style={{ fontSize: '0.75rem', background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: '6px', marginTop: '4px' }}>Hidden witness state</div>
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 900, fontFamily: 'Space Grotesk' }}>ZERO KNOWLEDGE VAULT</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>No plaintext exposure</div>
            </div>
          </div>

          {/* Huge Lime Green Smiley */}
          <svg className="eb-smiley" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#bef264" strokeWidth="6" />
            <ellipse cx="35" cy="35" rx="5" ry="10" fill="#bef264" transform="rotate(-15 35 35)" />
            <ellipse cx="65" cy="35" rx="5" ry="10" fill="#bef264" transform="rotate(15 65 35)" />
            <path d="M25 60 C 40 85, 60 85, 75 60" fill="none" stroke="#bef264" strokeWidth="6" strokeLinecap="round" />
          </svg>

          {/* Small dark rotating badge */}
          <div className="eb-badge">
            <div style={{ transform: 'rotate(-15deg)' }}>
              100%<br/>ZERO<br/>KNOWLEDGE
            </div>
          </div>
        </div>

        {/* Marquee Ticker */}
        <div className="eb-marquee-wrapper">
          <div className="eb-marquee-row">
            <div className="eb-marquee-item">
              PRIVACY — ZERO-KNOWLEDGE — CRYPTOGRAPHY — MIDNIGHT — SECURITY — VERIFICATION — TRUSTLESS — WEB3 — DECENTRALIZED — SMART CONTRACTS — COMPACT ZKIR — LEDGER — ZK-SNARK — SHIELDED STATE —&nbsp;
            </div>
            <div className="eb-marquee-item" aria-hidden="true">
              PRIVACY — ZERO-KNOWLEDGE — CRYPTOGRAPHY — MIDNIGHT — SECURITY — VERIFICATION — TRUSTLESS — WEB3 — DECENTRALIZED — SMART CONTRACTS — COMPACT ZKIR — LEDGER — ZK-SNARK — SHIELDED STATE —&nbsp;
            </div>
          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="neo-wrapper">
      {/* Header Bar */}
      <header className="neo-brand-header">
        <div className="neo-title-group">
          <div className="neo-star-burst">
            <span style={{ fontSize: '1.4rem' }}>✳️</span>
          </div>
          <div>
            <h1 className="neo-main-title">Confidential Salary</h1>
            <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: '0.9rem', color: '#1e293b' }}>
              Midnight Network Zero-Knowledge Proof DApp
            </div>
          </div>
        </div>

        <div className="neo-status-bar" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#e2e8f0', padding: '4px 12px', borderRadius: '100px', border: '2px solid #000' }}>
            <span style={{ marginRight: '8px' }}>👛</span>
            <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{walletAddress.slice(0, 16)}...</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="neo-status-dot" />
            <span>LOCAL NODE STANDALONE</span>
            <span className="neo-pill-tag" style={{ backgroundColor: '#fde047', marginLeft: '6px' }}>
              Port 32769 OK
            </span>
          </div>
        </div>
      </header>

      {/* Contract Address Banner */}
      <div className="neo-contract-banner">
        <div className="neo-contract-info">
          <div className="neo-badge-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', color: '#1e293b' }}>
              Active Smart Contract Address
            </div>
            <div className="neo-contract-text">{CONTRACT_ADDRESS}</div>
          </div>
        </div>

        <button className="neo-copy-btn" onClick={handleCopy}>
          {copied ? 'COPIED! ✅' : 'COPY ADDRESS 📋'}
        </button>
      </div>

      {/* Role Navigation Pills */}
      <nav className="neo-tabs-container">
        <button
          className="neo-tab-pill"
          onClick={() => setIsOnboarded(false)}
          style={{ backgroundColor: '#bef264', color: '#000', fontWeight: 900, border: '2.5px solid #000' }}
        >
          <span>⬅️</span> Back to Intro
        </button>
        <button
          className={`neo-tab-pill ${role === 'ALL' ? 'active' : ''}`}
          onClick={() => setRole('ALL')}
        >
          <span>👀</span> All Dashboards
        </button>
        <button
          className={`neo-tab-pill ${role === 'EMPLOYEE' ? 'active' : ''}`}
          onClick={() => setRole('EMPLOYEE')}
        >
          <span>👤</span> Employee Vault
        </button>
        <button
          className={`neo-tab-pill ${role === 'VERIFIER' ? 'active' : ''}`}
          onClick={() => setRole('VERIFIER')}
        >
          <span>🏦</span> Verifier Hub
        </button>
        <button
          className={`neo-tab-pill ${role === 'EMPLOYER' ? 'active' : ''}`}
          onClick={() => setRole('EMPLOYER')}
        >
          <span>💼</span> Employer Console
        </button>
      </nav>

      {/* Grid of Neo Cards */}
      <main className="neo-grid-layout">
        {/* Card 1: Your Analytics & Private Vault */}
        {(role === 'ALL' || role === 'EMPLOYEE') && (
          <section className="neo-card card-peach">
            <div className="neo-card-top">
              <div>
                <span className="neo-pill-tag" style={{ backgroundColor: '#fff' }}>
                  PRIVATE STATE 🔒
                </span>
                <h2 className="neo-card-title" style={{ marginTop: '6px' }}>
                  Your Analytics
                </h2>
                <p className="neo-card-subtitle">Zero-Knowledge Encrypted Salary</p>
              </div>
              <div className="neo-avatar-container">
                <VaultMascot />
              </div>
            </div>

            {/* Secret Salary Display */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '3.5px solid #000',
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '4px 4px 0px #000',
                marginBottom: '16px',
              }}
            >
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b' }}>
                PRIVATE SALARY (HIDDEN FROM LEDGER)
              </div>
              <div
                style={{
                  fontFamily: 'Syne',
                  fontSize: '2.5rem',
                  fontWeight: 900,
                  color: '#000',
                  margin: '4px 0',
                }}
              >
                ${userPrivateSalary.toLocaleString()}
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                <span className="neo-pill-tag" style={{ backgroundColor: '#bbf7d0', fontSize: '0.75rem' }}>
                  ZK-Shielded ✓
                </span>
                <span className="neo-pill-tag" style={{ backgroundColor: '#fef08a', fontSize: '0.75rem' }}>
                  Compact Witness Ready
                </span>
              </div>
            </div>

            {/* Verification Request Box */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '3.5px solid #000',
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '4px 4px 0px #000',
                flexGrow: 1,
              }}
            >
              <div style={{ fontWeight: '900', fontSize: '1.1rem', marginBottom: '8px' }}>
                Pending Verification Request
              </div>
              <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
                <strong>Bank of Midnight</strong> requests proof that your salary meets or exceeds:
              </p>
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: '#fde047',
                  border: '2.5px solid #000',
                  borderRadius: '12px',
                  padding: '8px 16px',
                  fontWeight: '900',
                  fontSize: '1.2rem',
                  boxShadow: '3px 3px 0px #000',
                  marginBottom: '16px',
                }}
              >
                Threshold: ${threshold.toLocaleString()}
              </div>

              <button
                className="neo-btn-primary neo-btn-lime"
                onClick={executeZkProof}
                disabled={isProving}
              >
                {isProving ? 'GENERATING ZK PROOF...' : '⚡ APPROVE & PROVE SALARY'}
              </button>

              {/* Live ZK Prover Pipeline Progress */}
              {proofStep > 0 && (
                <div className="neo-proof-timeline">
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '12px' }}>
                    ZK Execution Pipeline
                  </div>
                  <div className="neo-step-row">
                    <div className={`neo-step-num ${proofStep >= 1 ? 'step-done' : 'step-idle'}`}>
                      1
                    </div>
                    <div className="neo-step-text">Read Local Private Witness</div>
                  </div>
                  <div className="neo-step-row">
                    <div className={`neo-step-num ${proofStep >= 2 ? (proofStep === 2 ? 'step-active' : 'step-done') : 'step-idle'}`}>
                      2
                    </div>
                    <div className="neo-step-text">Execute Compact circuit (salary &gt;= threshold)</div>
                  </div>
                  <div className="neo-step-row">
                    <div className={`neo-step-num ${proofStep >= 3 ? (proofStep === 3 ? 'step-active' : 'step-done') : 'step-idle'}`}>
                      3
                    </div>
                    <div className="neo-step-text">Generate Proof on Proof Server (:32769)</div>
                  </div>
                  <div className="neo-step-row">
                    <div className={`neo-step-num ${proofStep >= 4 ? 'step-done' : 'step-idle'}`}>
                      4
                    </div>
                    <div className="neo-step-text">Submit Finalized Tx to Midnight Node</div>
                  </div>
                </div>
              )}

              {/* Status Badge Result */}
              {verificationStatus === 'VERIFIED' && (
                <div
                  style={{
                    marginTop: '16px',
                    backgroundColor: '#4ade80',
                    border: '3px solid #000',
                    borderRadius: '16px',
                    padding: '16px',
                    boxShadow: '4px 4px 0px #000',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ fontFamily: 'Syne', fontWeight: 900, fontSize: '1.3rem' }}>
                    ✅ SALARY VERIFIED!
                  </h3>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: '4px' }}>
                    Zero-Knowledge proof confirmed: Private salary satisfies {currencyInfo.symbol}{threshold.toLocaleString()} without revealing actual amount!
                  </p>

                  {/* Proof Expiry Timer */}
                  {proofTimestamp && expirySeconds > 0 && (
                    <div style={{
                      marginTop: '12px',
                      backgroundColor: '#000',
                      color: '#4ade80',
                      borderRadius: '12px',
                      padding: '10px 16px',
                      fontFamily: 'Space Grotesk',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      letterSpacing: '1px',
                    }}>
                      ⏳ PROOF VALID FOR: {formatExpiry(expirySeconds)}
                    </div>
                  )}

                  {/* QR Code Export Button */}
                  <button
                    onClick={() => setShowQR(!showQR)}
                    style={{
                      marginTop: '12px',
                      backgroundColor: '#000',
                      color: '#fff',
                      border: '2.5px solid #000',
                      borderRadius: '12px',
                      padding: '10px 20px',
                      fontFamily: 'Space Grotesk',
                      fontWeight: 900,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      boxShadow: '3px 3px 0px rgba(0,0,0,0.3)',
                    }}
                  >
                    {showQR ? '🔒 HIDE QR PROOF' : '📲 EXPORT ZK VERIFICATION QR'}
                  </button>

                  {/* QR Code Card */}
                  {showQR && (
                    <div style={{
                      marginTop: '16px',
                      backgroundColor: '#fff',
                      border: '3.5px solid #000',
                      borderRadius: '20px',
                      padding: '24px',
                      boxShadow: '6px 6px 0px #000',
                    }}>
                      <div style={{ fontWeight: 900, fontSize: '0.95rem', marginBottom: '4px', color: '#000' }}>
                        SCANNABLE ZK PROOF PASS
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '16px' }}>
                        Scan with any camera to verify on-chain
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                        <QRCodeSVG
                          value={JSON.stringify({
                            contract: CONTRACT_ADDRESS,
                            proofHash: proofHash,
                            threshold: thresholdInUSD,
                            currency: currency,
                            displayThreshold: threshold,
                            status: 'VERIFIED',
                            timestamp: proofTimestamp,
                            expiresAt: proofTimestamp ? proofTimestamp + 30 * 24 * 60 * 60 * 1000 : null,
                            network: 'midnight-standalone',
                          })}
                          size={180}
                          bgColor="#ffffff"
                          fgColor="#000000"
                          level="H"
                          includeMargin={true}
                        />
                      </div>
                      <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#334155', wordBreak: 'break-all', textAlign: 'left', backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '8px' }}>
                        <div><strong>Proof Hash:</strong> {proofHash}</div>
                        <div><strong>Contract:</strong> {CONTRACT_ADDRESS.slice(0, 20)}...</div>
                        <div><strong>Threshold:</strong> {currencyInfo.symbol}{threshold.toLocaleString()} ({currency}) → ${thresholdInUSD.toLocaleString()} USD</div>
                        <div><strong>Expires:</strong> {proofTimestamp ? new Date(proofTimestamp + 30 * 24 * 60 * 60 * 1000).toLocaleDateString() : 'N/A'}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {verificationStatus === 'FAILED' && (
                <div
                  style={{
                    marginTop: '16px',
                    backgroundColor: '#f87171',
                    border: '3px solid #000',
                    borderRadius: '16px',
                    padding: '16px',
                    boxShadow: '4px 4px 0px #000',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ fontFamily: 'Syne', fontWeight: 900, fontSize: '1.3rem', color: '#fff' }}>
                    ❌ VERIFICATION FAILED
                  </h3>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: '4px', color: '#fff' }}>
                    Your private salary does not meet the requested threshold of {currencyInfo.symbol}{threshold.toLocaleString()}. No proof was generated.
                  </p>
                </div>
              )}
              
              {/* Audit History Log */}
              {auditLog.length > 0 && (
                <div style={{ marginTop: '24px', borderTop: '3px solid #000', paddingTop: '16px' }}>
                  <div style={{ fontWeight: 900, fontSize: '1.05rem', marginBottom: '12px' }}>
                    📜 Verification Audit Log
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {auditLog.map((log, idx) => (
                      <div key={idx} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        backgroundColor: log.status === 'VERIFIED' ? '#f0fdf4' : '#fef2f2',
                        border: '2px solid #000',
                        padding: '10px 12px',
                        borderRadius: '8px'
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#64748b' }}>{log.hash.slice(0, 16)}...</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>${log.threshold.toLocaleString()}</span>
                          <span className="neo-pill-tag" style={{ 
                            backgroundColor: log.status === 'VERIFIED' ? '#4ade80' : '#f87171',
                            color: log.status === 'VERIFIED' ? '#000' : '#fff',
                            fontSize: '0.7rem',
                            padding: '4px 8px'
                          }}>
                            {log.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Card 2: Tracking & Verification Graph */}
        {(role === 'ALL' || role === 'VERIFIER') && (
          <section className="neo-card card-lime">
            <div className="neo-card-top">
              <div>
                <span className="neo-pill-tag" style={{ backgroundColor: '#fff' }}>
                  VERIFIER DASHBOARD 🏦
                </span>
                <h2 className="neo-card-title" style={{ marginTop: '6px' }}>
                  Threshold Visualizer
                </h2>
                <p className="neo-card-subtitle">Set minimum required income limit</p>
              </div>
              <div className="neo-avatar-container">
                <BurgerMascot />
              </div>
            </div>

            {/* Currency Selector */}
            <div className="neo-form-group">
              <label className="neo-label">🌍 Verification Currency</label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {Object.entries(CURRENCY_RATES).map(([code, info]) => (
                  <button
                    key={code}
                    onClick={() => setCurrency(code)}
                    className="neo-pill-tag"
                    style={{
                      cursor: 'pointer',
                      backgroundColor: currency === code ? '#000' : '#fff',
                      color: currency === code ? '#fff' : '#000',
                      fontSize: '0.8rem',
                      padding: '6px 12px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {info.symbol} {code}
                  </button>
                ))}
              </div>
              {currency !== 'USD' && (
                <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#475569', fontWeight: 700 }}>
                  💱 Auto-converting: {currencyInfo.symbol}{threshold.toLocaleString()} {currency} → ${thresholdInUSD.toLocaleString()} USD for ZK circuit
                </div>
              )}
            </div>

            {/* Threshold Slider Input */}
            <div className="neo-form-group">
              <label className="neo-label">
                Required Minimum Threshold: <strong>{currencyInfo.symbol}{threshold.toLocaleString()} {currency}</strong>
              </label>
              <input
                className="neo-input-styled"
                type="range"
                min="10000"
                max={Math.round(150000 * CURRENCY_RATES[currency].rate)}
                step={Math.round(5000 * CURRENCY_RATES[currency].rate)}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                style={{ cursor: 'pointer', accentColor: '#000' }}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                {[30000, 50000, 75000, 120000].map((usdPreset) => {
                  const localPreset = Math.round(usdPreset * CURRENCY_RATES[currency].rate);
                  return (
                    <button
                      key={usdPreset}
                      onClick={() => setThreshold(localPreset)}
                      className="neo-pill-tag"
                      style={{
                        cursor: 'pointer',
                        backgroundColor: threshold === localPreset ? '#000' : '#fff',
                        color: threshold === localPreset ? '#fff' : '#000',
                      }}
                    >
                      {currencyInfo.symbol}{(localPreset / 1000).toFixed(0)}k
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Visual Bar Graph */}
            <div className="neo-graph-container">
              <div className="neo-graph-title">
                <span>Threshold comparison</span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>ZK-Comparison</span>
              </div>
              <div className="neo-bars-flex">
                {[
                  { label: '$25k', val: 25000, color: '#a78bfa' },
                  { label: '$50k', val: 50000, color: '#38bdf8' },
                  { label: 'Target', val: threshold, color: '#f43f5e' },
                  { label: '$100k', val: 100000, color: '#4ade80' },
                  { label: '$125k', val: 125000, color: '#fde047' },
                ].map((item, idx) => {
                  const percent = Math.min(100, Math.max(15, (item.val / 150000) * 100));
                  return (
                    <div className="neo-bar-col" key={idx}>
                      <div
                        className="neo-bar-fill"
                        style={{
                          height: `${percent}%`,
                          backgroundColor: item.color,
                        }}
                      >
                        <span className="neo-bar-val">${item.val / 1000}k</span>
                      </div>
                      <span className="neo-bar-label">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button className="neo-btn-primary neo-btn-cyan" onClick={executeZkProof}>
              REQUEST NEW VERIFICATION PROOF
            </button>
          </section>
        )}

        {/* Card 3: Employer Credentials & Ledger State */}
        {(role === 'ALL' || role === 'EMPLOYER') && (
          <section className="neo-card card-rose">
            <div className="neo-card-top">
              <div>
                <span className="neo-pill-tag" style={{ backgroundColor: '#fff' }}>
                  EMPLOYER CONSOLE 💼
                </span>
                <h2 className="neo-card-title" style={{ marginTop: '6px' }}>
                  Issue Credential
                </h2>
                <p className="neo-card-subtitle">Mint private salary state to employee</p>
              </div>
              <div className="neo-avatar-container">
                <ZkShieldMascot />
              </div>
            </div>

            <div className="neo-form-group">
              <label className="neo-label">Employee Midnight Address</label>
              <input
                className="neo-input-styled"
                type="text"
                value={walletAddress}
                readOnly
              />
            </div>

            <div className="neo-form-group">
              <label className="neo-label">Base Confidential Salary (USD)</label>
              <input
                className="neo-input-styled"
                type="number"
                defaultValue={userPrivateSalary}
              />
            </div>

            <button className="neo-btn-primary neo-btn-accent">
              ISSUE ON-CHAIN CREDENTIAL 🚀
            </button>

            {/* Current Ledger Status Box */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '3.5px solid #000',
                borderRadius: '20px',
                padding: '18px',
                boxShadow: '4px 4px 0px #000',
                marginTop: '20px',
              }}
            >
              <div style={{ fontWeight: '900', fontSize: '1.05rem', marginBottom: '8px' }}>
                Public Ledger State Summary
              </div>
              <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                <div>
                  <strong>Contract Status:</strong>{' '}
                  <span
                    className="neo-pill-tag"
                    style={{
                      backgroundColor: verificationStatus === 'VERIFIED' ? '#4ade80' : (verificationStatus === 'FAILED' ? '#f87171' : '#fde047'),
                      color: verificationStatus === 'FAILED' ? '#fff' : '#000'
                    }}
                  >
                    {verificationStatus === 'VERIFIED' ? 'VERIFIED' : (verificationStatus === 'FAILED' ? 'REJECTED' : 'PENDING')}
                  </span>
                </div>
                <div style={{ marginTop: '6px' }}>
                  <strong>Ledger Threshold:</strong> ${threshold.toLocaleString()}
                </div>
                <div style={{ marginTop: '6px' }}>
                  <strong>Actual Salary:</strong> [Encrypted in ZK Private State]
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default App;
