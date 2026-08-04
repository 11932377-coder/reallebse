import { Link } from "react-router-dom";
import "../styles/About.css";

function About() {
  return (
    <main className="about-page">
      {/* Hero section */}
      <section className="about-hero">
        <p className="about-eyebrow">About RealLebse</p>

        <h1>
          Luxury deserves a second story.
        </h1>

        <p className="about-hero-text">
          RealLebse is a curated destination for authentic,
          pre-owned designer fashion. We bring together
          timeless handbags, shoes, accessories and special
          pieces that deserve to be loved again.
        </p>
      </section>

      {/* Our story */}
      <section className="about-story">
        <div className="about-story-heading">
          <p>Our Story</p>
          <h2>Pre-owned, carefully selected.</h2>
        </div>

        <div className="about-story-content">
          <p>
            RealLebse was created from a love for designer
            fashion and the belief that beautiful pieces
            should continue their journey instead of being
            forgotten.
          </p>

          <p>
            Every item is selected with attention to its
            condition, details and authenticity. Clear
            photos and honest descriptions help our
            customers shop with confidence.
          </p>

          <p>
            From vintage treasures to modern designer
            favourites, our collection gives each piece a
            new opportunity to become part of someone
            else’s wardrobe.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="about-values">
        <div className="about-value-card">
          <span>01</span>
          <h3>Carefully Curated</h3>

          <p>
            We select designer pieces that are stylish,
            special and worth adding to your collection.
          </p>
        </div>

        <div className="about-value-card">
          <span>02</span>
          <h3>Honest Condition</h3>

          <p>
            Every item is presented with detailed photos
            and a clear description of its condition.
          </p>
        </div>

        <div className="about-value-card">
          <span>03</span>
          <h3>A Second Life</h3>

          <p>
            Shopping pre-owned allows beautiful fashion to
            continue its story while encouraging a more
            thoughtful way to shop.
          </p>
        </div>
      </section>

      {/* Shopping information */}
      <section className="about-shopping">
        <div>
          <p className="about-eyebrow">Shop With Confidence</p>

          <h2>
            Every piece has a history. Your wardrobe can
            become its next chapter.
          </h2>
        </div>

        <div className="about-shopping-content">
          <p>
            Please review all product photos, measurements,
            condition notes and details before confirming
            your purchase.
          </p>

          <p>
            As our pieces are pre-owned and often
            one-of-a-kind, all confirmed sales are final.
          </p>

          <div className="about-buttons">
            <Link
              to="/catalog"
              className="about-primary-button"
            >
              Explore the Collection
            </Link>

            <Link
              to="/return-policy"
              className="about-secondary-button"
            >
              Read Our Policy
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;