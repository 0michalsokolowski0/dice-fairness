import './App.css'
import { DiceProvider } from './context/DiceContext'
import { InspectorPanel } from './components/layout/InspectorPanel'
import { RevealPanel } from './components/layout/RevealPanel'
import { Section } from './components/layout/Section'
import { NarrativeBlock } from './components/layout/NarrativeBlock'
import { ActOne } from './components/acts/ActOne'
import { ActTwo } from './components/acts/ActTwo'
import { ActThree } from './components/acts/ActThree'
import { ActFour } from './components/acts/ActFour'

export default function App() {
  return (
    <DiceProvider>
      <div className="app">
        <InspectorPanel />

        {/* ── Hero ─────────────────────────────────────── */}
        <div className="hero">
          <h1>Is Your Die Fair?</h1>
          <p className="hero-subtitle">
            An interactive journey through statistics — from frustrating to elegant
          </p>
        </div>

        {/* ── Intro ────────────────────────────────────── */}
        <Section>
          <NarrativeBlock>
            You've been handed a die before a big board game. Something feels off — you keep
            rolling certain faces too often. Could it be rigged? Or just bad luck?
          </NarrativeBlock>
          <NarrativeBlock>
            This is one of the oldest questions in probability. And the answer depends entirely
            on how you ask it. In this article, we'll explore three different statistical
            methods for testing a die — each one more powerful than the last.
          </NarrativeBlock>
          <NarrativeBlock>
            Each page load gives a new random bias — a fresh die with probabilities hidden from
            you. Roll it and see if you can catch which face is favored.
          </NarrativeBlock>

          {/* RevealPanel: inline reveal of true probabilities */}
          <div style={{ marginTop: 'var(--space-4)' }}>
            <RevealPanel />
          </div>
        </Section>

        <hr className="divider" />

        {/* ── Act I: Chi-Square ────────────────────────── */}
        <Section>
          <div className="act-header">
            <span className="act-number">Act I</span>
            <h2 className="act-title">The Classical Test</h2>
          </div>
          <NarrativeBlock>
            The chi-square test has been the workhorse of statistics for over a century.
            The idea is simple: compare what you <em>observed</em> to what you'd{' '}
            <em>expect</em> from a fair die. Think of χ² as a "distance from fair" score —
            the larger it is, the more suspicious your results.
          </NarrativeBlock>
          <NarrativeBlock>
            <strong>The formula:</strong> For each face, compute (observed − expected)² /
            expected. Sum all six. That's χ². With 60 rolls, a fair die expects 10 per face.
            If you got 15 sixes instead of 10, that face contributes (15−10)²/10 = 2.5 to the
            total. Bigger total = more suspicious.
          </NarrativeBlock>
          <NarrativeBlock>
            <strong>Degrees of freedom:</strong> df = 5, because a 6-sided die has 6
            categories — but once you know 5 of the counts, the 6th is determined. The χ²
            value is compared against a known distribution with this many degrees of freedom
            to produce a p-value.
          </NarrativeBlock>
          <NarrativeBlock>
            <strong>From χ² to p-value:</strong> The p-value answers: "If the die were truly
            fair, how often would I see a χ² this large?" A small p-value (below 0.05) is
            conventional evidence something is off. But it doesn't tell you{' '}
            <em>which face</em> is biased or <em>by how much</em>.
          </NarrativeBlock>

          <div className="interactive-box">
            <ActOne />
          </div>

          <NarrativeBlock>
            There's a fundamental problem here. The chi-square test requires a{' '}
            <em>fixed, pre-determined sample size</em>. We chose 60 arbitrarily.
            Too few rolls, and we might miss a real bias. Too many, and we've wasted time.
            And notice what the p-value{' '}
            <strong>doesn't</strong> tell us: it doesn't say <em>how much</em> the die
            is biased, or toward <em>which face</em>. It's a blunt instrument.
          </NarrativeBlock>
          <NarrativeBlock>
            The chi-square test can't even start giving answers until you've committed to a
            sample size. What if you could tell after just 20 rolls that the die is biased —
            without waiting for all 60? And what if the test could tell you{' '}
            <em>which face</em> and <em>by how much</em>?
          </NarrativeBlock>
        </Section>

        <hr className="divider" />

        {/* ── Act II: Bayesian ─────────────────────────── */}
        <Section>
          <div className="act-header">
            <span className="act-number">Act II</span>
            <h2 className="act-title">The Bayesian Approach</h2>
          </div>
          <NarrativeBlock>
            The chi-square test made us wait for a fixed number of rolls before saying anything.
            What if we could start learning about the die immediately — updating our beliefs after
            every single roll?
          </NarrativeBlock>
          <NarrativeBlock>
            The Bayesian approach treats each face's probability as something we're uncertain about
            and gradually learn. We start with a uniform prior — any probability equally likely for
            each face — and update after each roll using Bayes' theorem. The result is a{' '}
            <strong>Beta distribution</strong> per face: a curve showing where we think that face's
            true probability lies.
          </NarrativeBlock>
          <NarrativeBlock>
            Even after just 5–10 rolls, you'll see the curves start separating. The biased face's
            curve drifts away from 1/6 early. Unlike chi-square, you don't have to wait — you can
            see which face is suspicious and by how much, from the start.
          </NarrativeBlock>

          <div className="interactive-box">
            <ActTwo />
          </div>

          <NarrativeBlock>
            The Bayesian approach gives us something richer: not just "yes or no", but a
            full picture of our uncertainty for <em>every face</em>. The curve's peak is our
            best estimate of that face's true probability; its width reflects how confident we are.
            The shaded region under each curve marks the <strong>95% credible interval</strong> — the
            range where we believe the true probability lies with 95% confidence. Watch how the bands
            narrow as you roll more: after ~100 rolls, estimates are within ±0.04; after ~300, within
            ±0.02. As rolls accumulate, the curves narrow and drift toward the true biases hidden in
            this die. Click a face in the legend to isolate its curve and credible interval.
          </NarrativeBlock>
          <NarrativeBlock>
            We now know <em>which face</em> is suspicious and <em>by how much</em> — something
            chi-square couldn't tell us. But we still don't know <em>when we have enough
            evidence to stop rolling</em>. That's what Act III solves.
          </NarrativeBlock>
        </Section>

        <hr className="divider" />

        {/* ── Act III: SPRT ────────────────────────────── */}
        <Section>
          <div className="act-header">
            <span className="act-number">Act III</span>
            <h2 className="act-title">The Sequential Probability Ratio Test</h2>
          </div>
          <NarrativeBlock>
            We can now detect <em>which face</em> is biased and <em>by how much</em> — but
            the Bayesian approach still doesn't tell us <em>when to stop</em>. The Sequential
            Probability Ratio Test (SPRT), invented by Abraham Wald during World War II, solves
            exactly this: it stops as soon as there is enough evidence, and not a moment later.
          </NarrativeBlock>
          <NarrativeBlock>
            For each face, we keep a running log-likelihood ratio score. Each roll either
            hits that face (pushing the score up) or misses (pushing it down). When the score
            crosses a boundary, we decide. No fixed sample size needed.
          </NarrativeBlock>
          <NarrativeBlock>
            The original SPRT only tests one alternative at a time: "is this face's probability
            1/6 or 0.25?" Here we test <em>multiple alternatives at once</em> — from P = 0.05
            (strongly under-represented) to P = 0.40 (strongly over-represented). Each face gets
            its own mini-chart. A walk crossing the upper boundary confirms that alternative; the
            lower boundary rejects it. You can adjust the number of alternatives with the slider.
          </NarrativeBlock>

          <div className="interactive-box">
            <ActThree />
          </div>

          <NarrativeBlock>
            SPRT is powerful precisely because it's <em>sequential</em>: it stops as soon as
            there's enough evidence, and not a moment later. With multiple alternatives, you can
            also see <em>which probability best fits</em> the biased face — the walk that crosses
            the upper boundary first is your best guess at the true bias. Each face is tested
            independently; the biased ones are caught quickly, the fair ones confirmed once enough
            non-hits accumulate.
          </NarrativeBlock>
        </Section>

        <hr className="divider" />

        {/* ── Act IV: User Roll Input ───────────────────── */}
        <Section>
          <div className="act-header">
            <span className="act-number">Act IV</span>
            <h2 className="act-title">Your Turn</h2>
          </div>
          <NarrativeBlock>
            Now it's your turn. Grab a real die — or use one you suspect might be loaded —
            and enter your rolls below. All three methods will analyze your data at once,
            so you can see what each one says about your die.
          </NarrativeBlock>

          <div className="interactive-box">
            <ActFour />
          </div>

          <NarrativeBlock>
            Compare the three panels. Do they agree? The chi-square gives a yes/no answer.
            The Bayesian curves show you the full picture of uncertainty per face.
            The SPRT tells you, face by face, when the evidence was strong enough to decide.
          </NarrativeBlock>
        </Section>

        <hr className="divider" />

        {/* ── Conclusion ───────────────────────────────── */}
        <Section>
          <h2 style={{ marginBottom: 'var(--space-6)' }}>Three Methods, One Die</h2>
          <NarrativeBlock>
            Each method answers a different question:
          </NarrativeBlock>
          <div className="method-cards">
            <div className="method-card" style={{ borderTop: '3px solid var(--color-accent-2)' }}>
              <div className="method-card-title">Chi-Square</div>
              <p>"Is there <em>any</em> deviation from fair across all faces, in 60 rolls?"</p>
              <p style={{ marginTop: 'var(--space-2)' }}>
                Fast, interpretable, but requires a fixed sample size and can't identify
                which face is biased or by how much.
              </p>
            </div>
            <div className="method-card" style={{ borderTop: '3px solid var(--color-accent-3)' }}>
              <div className="method-card-title">Bayesian</div>
              <p>"What is our best estimate of P(face) for each face, given everything we've seen?"</p>
              <p style={{ marginTop: 'var(--space-2)' }}>
                Richest output — a full probability distribution per face — but no natural stopping point.
              </p>
            </div>
            <div className="method-card" style={{ borderTop: '3px solid var(--color-accent)' }}>
              <div className="method-card-title">SPRT</div>
              <p>"For each face: between fair (1/6) and biased (0.25), which is more likely?"</p>
              <p style={{ marginTop: 'var(--space-2)' }}>
                Stops as soon as there's enough evidence per face. Optimal for sequential data.
              </p>
            </div>
          </div>
          <NarrativeBlock>
            In practice, statisticians combine these approaches. But next time you
            suspect a loaded die — reach for SPRT.
          </NarrativeBlock>
          <p className="caption">
            Built with React, Chart.js, and D3.js. Math implemented from scratch — no
            stats libraries. Source available on GitHub.
          </p>
        </Section>

        <div style={{ height: 'var(--space-24)' }} />
      </div>
    </DiceProvider>
  )
}
