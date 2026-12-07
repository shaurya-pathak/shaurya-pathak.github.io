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
          <h1 className="maia-title">Maia Zero</h1>
          <p className="eyebrow"><em>Chess research experiment · November 2026</em></p>
          <a className="text-link" href="/maia-zero/slides/">View the presentation →</a>
        </header>
        <div className="article-body">
          <p>
            Can a constrained reasoning model predict human moves by imitating how
            people actually think: carrying a plan across moves, spending extra
            time on hard positions, and occasionally missing things?
          </p>
          <h2>How it works</h2>
          <p>
            Instead of training directly on human game logs like Maia, Maia Zero
            constrains a general reasoning model to approximate human decision-making:
          </p>
          <ul className="maia-list">
            <li><strong>Input:</strong> A plain 8×8 text board (more complex representations, like a square-control grid, actually degraded performance).</li>
            <li><strong>Memory:</strong> One continuous session across the entire game to maintain multi-move plans.</li>
            <li><strong>Compute routing:</strong> Maia-2 estimates position ambiguity to decide how much thinking effort the model should spend on candidate lines.</li>
          </ul>
          <h2>Results</h2>
          <p>
            Tested on 96 frozen positions from 96 Lichess Rapid games (players rated 1500–1900):
          </p>
          <ul className="maia-list">
            <li><strong>Maia Zero:</strong> 41 / 96 human move matches (42.7%)</li>
            <li><strong>Maia-2:</strong> 46 / 96 human move matches (47.9%)</li>
          </ul>
          <p>
            The 5.2 percentage-point gap isn't statistically significant on this
            sample size (paired 95% CI: −15.6 to +5.2 points; McNemar <em>p</em> = 0.44).
            Because single-move accuracy misses multi-move dynamics, I also
            reviewed error profiles, plan continuity, and thinking time to see if
            the mistakes looked human. (Early results, scoped to Rapid play;
            broader validation is still needed.)
          </p>
          <h2>Takeaways</h2>
          <ul className="maia-list">
            <li><strong>Don't over-patch prompts:</strong> Writing a new rule for every mistake just adds noise.</li>
            <li><strong>Focus on fundamentals:</strong> Preserving game context and keeping the board representation clean mattered most.</li>
            <li><strong>Accept plausible variance:</strong> Don't force alignment with Maia-2 when Maia Zero's choice is still a realistic human move.</li>
          </ul>
          <p>
            Chess is just a testbed for a broader problem: forecasting how humans
            behave when their time, attention, and reasoning are limited.
          </p>
        </div>
      </article>
      <Link className="back-link" href="/work/">← All tools</Link>
      <SiteFooter />
    </main>
  );
}
