import { Connection, PublicKey, Transaction, SystemProgram } from '@solana/web3.js'
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor'
import { WalletContextState } from '@solana/wallet-adapter-react'
import idl from '../programs/crypto-voting/target/idl/crypto_voting.json'

const PROGRAM_ID = new PublicKey(process.env.NEXT_PUBLIC_PROGRAM_ID || 'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS')

export interface VotingPeriod {
  authority: PublicKey
  startTime: number
  endTime: number
  isActive: boolean
  totalVotes: number
}

export interface VoteEvent {
  eventType: string
  username: string
  category: string
  isBest: boolean
  timestamp: number
}

export class SolanaService {
  private connection: Connection
  private program: Program | null = null
  private isDemo: boolean

  constructor() {
    this.connection = new Connection(
      process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
      'confirmed'
    )
    this.isDemo = process.env.NODE_ENV === 'development' || !process.env.NEXT_PUBLIC_PROGRAM_ID
    
    // Initialiser le programme uniquement côté client
    if (typeof window !== 'undefined') {
      try {
        this.program = new Program(idl as any, PROGRAM_ID)
      } catch (error) {
        console.warn('Impossible d\'initialiser le programme Anchor:', error)
        this.program = null
      }
    }
  }

  async initializeVotingPeriod(wallet: WalletContextState): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet non connecté')
    }

    if (this.isDemo || !this.program) {
      // Mode démo - simuler une transaction
      console.log('Mode démo: Initialisation de la période de vote simulée')
      return 'demo_transaction_signature_' + Date.now()
    }

    const provider = new AnchorProvider(
      this.connection,
      wallet as any,
      { preflightCommitment: 'confirmed' }
    )

    const program = new Program(idl as any, PROGRAM_ID, provider)

    const [votingPeriodPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('voting_period')],
      PROGRAM_ID
    )

    const tx = await program.methods
      .initialize()
      .accounts({
        votingPeriod: votingPeriodPDA,
        authority: wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    return tx
  }

  async vote(
    wallet: WalletContextState,
    username: string,
    category: string,
    isBest: boolean
  ): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet non connecté')
    }

    if (this.isDemo || !this.program) {
      // Mode démo - simuler un vote
      console.log(`Mode démo: Vote simulé pour ${username} (${category}) - ${isBest ? 'Meilleur' : 'Pire'}`)
      return 'demo_vote_transaction_' + Date.now()
    }

    const provider = new AnchorProvider(
      this.connection,
      wallet as any,
      { preflightCommitment: 'confirmed' }
    )

    const program = new Program(idl as any, PROGRAM_ID, provider)

    const [votingPeriodPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('voting_period')],
      PROGRAM_ID
    )

    const [voterPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('voter'), wallet.publicKey.toBuffer()],
      PROGRAM_ID
    )

    const tx = await program.methods
      .vote(username, category, isBest)
      .accounts({
        votingPeriod: votingPeriodPDA,
        voter: voterPDA,
        voterUser: wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc()

    return tx
  }

  async getVotingPeriod(): Promise<VotingPeriod | null> {
    if (this.isDemo) {
      // Données de démonstration pour le développement local
      const now = Math.floor(Date.now() / 1000)
      return {
        authority: new PublicKey('11111111111111111111111111111111'),
        startTime: now - (7 * 24 * 60 * 60), // Il y a 7 jours
        endTime: now + (23 * 24 * 60 * 60), // Dans 23 jours
        isActive: true,
        totalVotes: Math.floor(Math.random() * 1000) + 100,
      }
    }

    try {
      const [votingPeriodPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('voting_period')],
        PROGRAM_ID
      )

      const account = await this.connection.getAccountInfo(votingPeriodPDA)
      if (!account) return null

      // Décoder les données selon la structure du smart contract
      const data = account.data
      const authority = new PublicKey(data.slice(8, 40))
      const startTime = data.readBigInt64LE(40)
      const endTime = data.readBigInt64LE(48)
      const isActive = data.readUInt8(56) === 1
      const totalVotes = data.readBigUInt64LE(57)

      return {
        authority,
        startTime: Number(startTime),
        endTime: Number(endTime),
        isActive,
        totalVotes: Number(totalVotes),
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de la période de vote:', error)
      return null
    }
  }

  async getLeaderboard(category: string): Promise<void> {
    if (this.isDemo || !this.program) {
      console.log(`Mode démo: Demande de leaderboard pour ${category}`)
      return
    }

    const [votingPeriodPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('voting_period')],
      PROGRAM_ID
    )

    const program = new Program(idl as any, PROGRAM_ID, {
      connection: this.connection,
    } as any)

    await program.methods
      .getLeaderboard(category)
      .accounts({
        votingPeriod: votingPeriodPDA,
      })
      .rpc()
  }

  async resetPeriod(wallet: WalletContextState): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet non connecté')
    }

    if (this.isDemo || !this.program) {
      console.log('Mode démo: Reset de la période de vote simulé')
      return 'demo_reset_transaction_' + Date.now()
    }

    const provider = new AnchorProvider(
      this.connection,
      wallet as any,
      { preflightCommitment: 'confirmed' }
    )

    const program = new Program(idl as any, PROGRAM_ID, provider)

    const [votingPeriodPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('voting_period')],
      PROGRAM_ID
    )

    const tx = await program.methods
      .resetPeriod()
      .accounts({
        votingPeriod: votingPeriodPDA,
        authority: wallet.publicKey,
      })
      .rpc()

    return tx
  }

  // Écouter les événements en temps réel
  onVoteEvent(callback: (event: VoteEvent) => void): () => void {
    const subscriptionId = this.connection.onLogs(
      PROGRAM_ID,
      (logs, context) => {
        try {
          // Parser les logs pour extraire les événements
          // Cette partie nécessiterait une implémentation plus complexe
          // pour décoder les événements Anchor
          console.log('Nouveau vote détecté:', logs)
        } catch (error) {
          console.error('Erreur lors du parsing des événements:', error)
        }
      },
      'confirmed'
    )

    return () => {
      this.connection.removeOnLogsListener(subscriptionId)
    }
  }
}

export const solanaService = new SolanaService()
