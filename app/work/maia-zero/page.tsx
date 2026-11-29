import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../../components/SiteFooter";
import { SiteHeader } from "../../components/SiteHeader";

export const metadata: Metadata = {
  title: "Maia Zero",
  description:
    "An experiment in forecasting human chess decisions by imitating the process behind them.",
};

export default function MaiaZeroPage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <article>
        <header className="article-header">
          <p className="eyebrow">Chess research experiment · November 2026</p>
          <h1 className="maia-title">Maia Zero</h1>
          <p className="maia-subtitle">Forecasting irrational agents by playing chess.</p>
          <a className="text-link" href="/maia-zero/slides/">View the presentation →</a>
        </header>
        <div className="article-body">
          <p>
            I wanted to see whether a reasoning model could play chess like a person:
            carry a plan across moves, spend more time at a difficult crossroads,
            and sometimes overlook something. The question was whether imitating
            that process could help predict what a human would actually do.
          </p>
          <h2>Clone the process</h2>
          <p>
            Maia learns to predict moves from human games. I tried a different
            approach: constrain a general reasoning model to approximate the
            process behind a move. The player sees an 8×8 text board, keeps one
            continuous session across a game, and can check candidate lines.
            Maia-2 estimates how ambiguous a position is to help route thinking effort.
          </p>
          <p>
            I iterated by playing games, reviewing decisions, and comparing changes
            on 96 frozen positions from 96 different Lichess games, with players
            rated 1500–1900. Some additions helped; others added complexity or
            made the player less human. A more elaborate square-control grid,
            for example, performed worse than a plain board.
          </p>
          <h2>What the experiment found</h2>
          <dl className="maia-results">
            <div><dt>41 / 96</dt><dd>Maia Zero moves matched the human move (42.7%).</dd></div>
            <div><dt>46 / 96</dt><dd>Maia-2 moves matched the human move (47.9%).</dd></div>
          </dl>
          <p>
            That is a 5.2 percentage-point gap on this sample. The paired 95%
            confidence interval for Maia Zero minus Maia-2 spans −15.6 to +5.2
            points (McNemar p = 0.44). The result is comparable within the
            uncertainty of a small experiment; it does not establish equal performance.
          </p>
          <p>
            Matching a single move also leaves out what happens across a game.
            I looked at error profiles, continuing plans, and thinking time to
            explore whether the mistakes looked human. These are early results,
            scoped to Rapid play, with broader validation still to do.
          </p>
          <h2>What I took away</h2>
          <p>
            Iteration made it easy to accumulate a new prompt rule for every
            mistake. The more useful changes were broader: preserve context,
            show the board clearly, and avoid fixing every disagreement with Maia
            when the alternative still looked like a plausible human move.
          </p>
          <p>
            Chess is a small, measurable sandbox for a larger question: can
            constrained AI agents help forecast how people behave when their
            attention, time, and reasoning are imperfect?
          </p>
          <a className="text-link" href="/maia-zero/slides/">
            Forecasting Irrational Agents by Playing Chess — full slide deck →
          </a>
        </div>
      </article>
      <Link className="back-link" href="/work/">← All tools</Link>
      <SiteFooter />
    </main>
  );
}
