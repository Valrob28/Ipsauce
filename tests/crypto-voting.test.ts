import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { CryptoVoting } from '../programs/crypto-voting/target/types/crypto_voting'
import { expect } from 'chai'

describe('crypto-voting', () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env())

  const program = anchor.workspace.CryptoVoting as Program<CryptoVoting>
  const provider = anchor.getProvider()

  // Test accounts
  let votingPeriod: anchor.web3.PublicKey
  let voter: anchor.web3.PublicKey
  let authority: anchor.web3.Keypair

  before(async () => {
    authority = anchor.web3.Keypair.generate()
    
    // Airdrop SOL to authority
    const signature = await provider.connection.requestAirdrop(
      authority.publicKey,
      anchor.web3.LAMPORTS_PER_SOL
    )
    await provider.connection.confirmTransaction(signature)

    // Derive PDAs
    ;[votingPeriod] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from('voting_period')],
      program.programId
    )
  })

  it('Initializes voting period', async () => {
    const tx = await program.methods
      .initialize()
      .accounts({
        votingPeriod: votingPeriod,
        authority: authority.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([authority])
      .rpc()

    console.log('Initialize transaction signature:', tx)

    // Fetch the voting period account
    const votingPeriodAccount = await program.account.votingPeriod.fetch(votingPeriod)
    
    expect(votingPeriodAccount.authority.toString()).to.equal(authority.publicKey.toString())
    expect(votingPeriodAccount.isActive).to.be.true
    expect(votingPeriodAccount.totalVotes.toNumber()).to.equal(0)
  })

  it('Votes for an influencer', async () => {
    const voterUser = anchor.web3.Keypair.generate()
    
    // Airdrop SOL to voter
    const signature = await provider.connection.requestAirdrop(
      voterUser.publicKey,
      anchor.web3.LAMPORTS_PER_SOL
    )
    await provider.connection.confirmTransaction(signature)

    // Derive voter PDA
    ;[voter] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from('voter'), voterUser.publicKey.toBuffer()],
      program.programId
    )

    const tx = await program.methods
      .vote('elonmusk', 'analysis', true)
      .accounts({
        votingPeriod: votingPeriod,
        voter: voter,
        voterUser: voterUser.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([voterUser])
      .rpc()

    console.log('Vote transaction signature:', tx)

    // Fetch the voter account
    const voterAccount = await program.account.voter.fetch(voter)
    
    expect(voterAccount.user.toString()).to.equal(voterUser.publicKey.toString())
    expect(voterAccount.hasVoted).to.be.true

    // Fetch the updated voting period
    const votingPeriodAccount = await program.account.votingPeriod.fetch(votingPeriod)
    expect(votingPeriodAccount.totalVotes.toNumber()).to.equal(1)
  })

  it('Prevents double voting', async () => {
    const voterUser = anchor.web3.Keypair.generate()
    
    // Airdrop SOL to voter
    const signature = await provider.connection.requestAirdrop(
      voterUser.publicKey,
      anchor.web3.LAMPORTS_PER_SOL
    )
    await provider.connection.confirmTransaction(signature)

    // Derive voter PDA
    const [voterPDA] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from('voter'), voterUser.publicKey.toBuffer()],
      program.programId
    )

    // First vote should succeed
    await program.methods
      .vote('vitalik', 'news', false)
      .accounts({
        votingPeriod: votingPeriod,
        voter: voterPDA,
        voterUser: voterUser.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([voterUser])
      .rpc()

    // Second vote should fail
    try {
      await program.methods
        .vote('cz_binance', 'education', true)
        .accounts({
          votingPeriod: votingPeriod,
          voter: voterPDA,
          voterUser: voterUser.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([voterUser])
        .rpc()
      
      expect.fail('Second vote should have failed')
    } catch (error) {
      expect(error.message).to.include('AlreadyVoted')
    }
  })

  it('Gets leaderboard', async () => {
    const tx = await program.methods
      .getLeaderboard('analysis')
      .accounts({
        votingPeriod: votingPeriod,
      })
      .rpc()

    console.log('Get leaderboard transaction signature:', tx)
  })

  it('Resets voting period (authority only)', async () => {
    const tx = await program.methods
      .resetPeriod()
      .accounts({
        votingPeriod: votingPeriod,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc()

    console.log('Reset period transaction signature:', tx)

    // Fetch the voting period account
    const votingPeriodAccount = await program.account.votingPeriod.fetch(votingPeriod)
    
    expect(votingPeriodAccount.totalVotes.toNumber()).to.equal(0)
    expect(votingPeriodAccount.isActive).to.be.true
  })

  it('Prevents unauthorized reset', async () => {
    const unauthorizedUser = anchor.web3.Keypair.generate()
    
    // Airdrop SOL to unauthorized user
    const signature = await provider.connection.requestAirdrop(
      unauthorizedUser.publicKey,
      anchor.web3.LAMPORTS_PER_SOL
    )
    await provider.connection.confirmTransaction(signature)

    try {
      await program.methods
        .resetPeriod()
        .accounts({
          votingPeriod: votingPeriod,
          authority: unauthorizedUser.publicKey,
        })
        .signers([unauthorizedUser])
        .rpc()
      
      expect.fail('Unauthorized reset should have failed')
    } catch (error) {
      expect(error.message).to.include('Unauthorized')
    }
  })
})


