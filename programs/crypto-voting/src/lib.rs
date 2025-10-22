use anchor_lang::prelude::*;

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod crypto_voting {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let voting_period = &mut ctx.accounts.voting_period;
        voting_period.authority = ctx.accounts.authority.key();
        voting_period.start_time = Clock::get()?.unix_timestamp;
        voting_period.end_time = Clock::get()?.unix_timestamp + (30 * 24 * 60 * 60); // 30 jours
        voting_period.is_active = true;
        voting_period.total_votes = 0;
        
        emit!(VoteEvent {
            event_type: "initialize".to_string(),
            username: "system".to_string(),
            category: "system".to_string(),
            is_best: false,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    pub fn vote(ctx: Context<Vote>, username: String, category: String, is_best: bool) -> Result<()> {
        let voting_period = &mut ctx.accounts.voting_period;
        let voter = &mut ctx.accounts.voter;
        
        // Vérifier que la période de vote est active
        require!(voting_period.is_active, ErrorCode::VotingPeriodInactive);
        
        // Vérifier que la période n'est pas expirée
        let current_time = Clock::get()?.unix_timestamp;
        require!(current_time <= voting_period.end_time, ErrorCode::VotingPeriodExpired);
        
        // Vérifier que l'utilisateur n'a pas déjà voté
        require!(!voter.has_voted, ErrorCode::AlreadyVoted);
        
        // Marquer l'utilisateur comme ayant voté
        voter.has_voted = true;
        voter.vote_timestamp = current_time;
        
        // Incrémenter le compteur de votes
        voting_period.total_votes += 1;
        
        emit!(VoteEvent {
            event_type: "vote".to_string(),
            username: username.clone(),
            category: category.clone(),
            is_best,
            timestamp: current_time,
        });

        msg!("Vote enregistré pour {} dans la catégorie {}: {}", username, category, if is_best { "meilleur" } else { "pire" });

        Ok(())
    }

    pub fn get_leaderboard(ctx: Context<GetLeaderboard>, category: String) -> Result<()> {
        // Cette fonction sera implémentée côté client pour récupérer les données
        // Le smart contract émet un événement pour déclencher la mise à jour
        emit!(VoteEvent {
            event_type: "leaderboard_request".to_string(),
            username: "system".to_string(),
            category,
            is_best: false,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    pub fn reset_period(ctx: Context<ResetPeriod>) -> Result<()> {
        let voting_period = &mut ctx.accounts.voting_period;
        
        // Vérifier que seul l'autorité peut reset
        require!(ctx.accounts.authority.key() == voting_period.authority, ErrorCode::Unauthorized);
        
        // Reset de la période
        voting_period.start_time = Clock::get()?.unix_timestamp;
        voting_period.end_time = Clock::get()?.unix_timestamp + (30 * 24 * 60 * 60);
        voting_period.is_active = true;
        voting_period.total_votes = 0;
        
        emit!(VoteEvent {
            event_type: "reset".to_string(),
            username: "system".to_string(),
            category: "system".to_string(),
            is_best: false,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + 32 + 8 + 8 + 1 + 8, // discriminator + authority + start_time + end_time + is_active + total_votes
        seeds = [b"voting_period"],
        bump
    )]
    pub voting_period: Account<'info, VotingPeriod>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Vote<'info> {
    #[account(
        mut,
        seeds = [b"voting_period"],
        bump
    )]
    pub voting_period: Account<'info, VotingPeriod>,
    
    #[account(
        init_if_needed,
        payer = voter_user,
        space = 8 + 32 + 1 + 8, // discriminator + user + has_voted + vote_timestamp
        seeds = [b"voter", voter_user.key().as_ref()],
        bump
    )]
    pub voter: Account<'info, Voter>,
    
    #[account(mut)]
    pub voter_user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct GetLeaderboard<'info> {
    #[account(
        seeds = [b"voting_period"],
        bump
    )]
    pub voting_period: Account<'info, VotingPeriod>,
}

#[derive(Accounts)]
pub struct ResetPeriod<'info> {
    #[account(
        mut,
        seeds = [b"voting_period"],
        bump
    )]
    pub voting_period: Account<'info, VotingPeriod>,
    
    pub authority: Signer<'info>,
}

#[account]
pub struct VotingPeriod {
    pub authority: Pubkey,
    pub start_time: i64,
    pub end_time: i64,
    pub is_active: bool,
    pub total_votes: u64,
}

#[account]
pub struct Voter {
    pub user: Pubkey,
    pub has_voted: bool,
    pub vote_timestamp: i64,
}

#[event]
pub struct VoteEvent {
    pub event_type: String,
    pub username: String,
    pub category: String,
    pub is_best: bool,
    pub timestamp: i64,
}

#[error_code]
pub enum ErrorCode {
    #[msg("La période de vote n'est pas active")]
    VotingPeriodInactive,
    #[msg("La période de vote a expiré")]
    VotingPeriodExpired,
    #[msg("Vous avez déjà voté")]
    AlreadyVoted,
    #[msg("Non autorisé")]
    Unauthorized,
}


