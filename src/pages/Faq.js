import { useState } from "react";
import "../styles/Faq.css";

const faqItems = [
  {
    question: "Are RealLebse items authentic?",
    answer: (
      <>
        <p>
          Every item is carefully reviewed using our years
          of experience with pre-owned designer fashion.
        </p>

        <p>
          For selected items, we may also use professional
          authentication services such as Entrupy or
          LegitGrails. Entrupy may be used specifically for
          Chanel and Hermès items when applicable.
        </p>

        <p>
          Any available authentication information will be
          mentioned in the product details.
        </p>
      </>
    ),
  },
  {
    question: "Where is RealLebse located?",
    answer: (
      <p>
        RealLebse is based in Haret Hreik, Beirut, Lebanon.
        Delivery and collection arrangements can be
        discussed directly with us.
      </p>
    ),
  },
  {
    question: "What payment methods do you accept?",
    answer: (
      <p>
        We currently accept cash payments and Whish Money.
        Payment and delivery details will be confirmed
        directly with the customer.
      </p>
    ),
  },
  {
    question: "Can I return or exchange an item?",
    answer: (
      <>
        <p>
          No returns, exchanges, or cancellations are
          accepted after an order is confirmed.
        </p>

        <p>
          Most of our items are rare, pre-owned, and
          one-of-a-kind. Customers should carefully review
          all photos, condition details, measurements, and
          descriptions before purchasing.
        </p>
      </>
    ),
  },
  {
    question: "How do you describe an item's condition?",
    answer: (
      <div className="faq-condition-list">
        <p>
          <strong>Like New:</strong> Worn once and still
          structured and close to its original new
          condition.
        </p>

        <p>
          <strong>Excellent:</strong> Gently used with very
          minimal signs of wear.
        </p>

        <p>
          <strong>Very Good:</strong> In good shape with
          minor signs of use.
        </p>

        <p>
          <strong>Good:</strong> Shows more noticeable use.
          Any significant defects are usually on hidden or
          less visible areas.
        </p>

        <p>
          <strong>Fair:</strong> Shows heavy signs of wear
          or visible defects but remains wearable. The item
          may need cleaning or restoration.
        </p>
      </div>
    ),
  },
  {
    question: "Can I reserve an item?",
    answer: (
      <p>
        Yes. Reservations may be accepted with a deposit.
        The deposit amount and reservation period can be
        discussed with us through WhatsApp.
      </p>
    ),
  },
  {
    question: "Can I sell or consign my designer items?",
    answer: (
      <>
        <p>
          Yes. RealLebse accepts selected authentic designer
          pieces for sale or consignment.
        </p>

        <p>
          Send us clear photos, the brand name, condition,
          available accessories, and your expected price
          through Instagram or WhatsApp. We will review the
          item and discuss the consignment details with you.
        </p>
      </>
    ),
  },
  {
    question: "How can I contact RealLebse?",
    answer: (
      <div className="faq-contact-links">
        <p>
          You can contact us through Instagram or WhatsApp
          for product questions, reservations, delivery,
          authentication information, and consignment.
        </p>

        <a
          href="https://www.instagram.com/reallebse/"
          target="_blank"
          rel="noreferrer"
        >
          Instagram: @reallebse
        </a>

        <a
          href="https://wa.me/96181680198"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp: +961 81 680 198
        </a>
      </div>
    ),
  },
];

function Faq() {
  const [openIndex, setOpenIndex] = useState(null);

  function toggleQuestion(index) {
    setOpenIndex((currentIndex) =>
      currentIndex === index ? null : index
    );
  }

  return (
    <main className="faq-page">
      <section className="faq-hero">
        <p className="faq-eyebrow">
          RealLebse Help
        </p>

        <h1>Frequently Asked Questions</h1>

        <p>
          Find information about authenticity, condition,
          payments, reservations, returns, and consignment.
        </p>
      </section>

      <section className="faq-container">
        <div className="faq-heading">
          <p className="faq-eyebrow">
            Need to Know
          </p>

          <h2>Shopping with RealLebse</h2>

          <p>
            Open a question below to view more information.
          </p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <article
                className={`faq-item ${
                  isOpen ? "faq-item-open" : ""
                }`}
                key={item.question}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => toggleQuestion(index)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>

                  <span className="faq-icon">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div className="faq-answer">
                    {item.answer}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="faq-contact">
        <div>
          <p className="faq-eyebrow">
            Still Have Questions?
          </p>

          <h2>Contact RealLebse directly</h2>

          <p>
            Ask us about an item before confirming your
            purchase. We are available through Instagram
            and WhatsApp.
          </p>
        </div>

        <div className="faq-contact-buttons">
          <a
            href="https://www.instagram.com/reallebse/"
            target="_blank"
            rel="noreferrer"
            className="faq-secondary-button"
          >
            Instagram
          </a>

          <a
            href="https://wa.me/96181680198"
            target="_blank"
            rel="noreferrer"
            className="faq-primary-button"
          >
            WhatsApp Us
          </a>
        </div>
      </section>
    </main>
  );
}

export default Faq;