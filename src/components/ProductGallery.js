import { useEffect, useState } from "react";
import "../styles/ProductGallery.css";

function ProductGallery({ images, productName }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [images]);

  function showPreviousImage() {
    setCurrentIndex((previousIndex) =>
      previousIndex === 0 ? images.length - 1 : previousIndex - 1
    );
  }

  function showNextImage() {
    setCurrentIndex((previousIndex) =>
      previousIndex === images.length - 1 ? 0 : previousIndex + 1
    );
  }

  if (!images || images.length === 0) {
    return (
      <div className="product-gallery-empty">
        Product image is unavailable.
      </div>
    );
  }

  return (
    <section className="product-gallery">
      <div className="product-main-image-container">
        <img
          src={images[currentIndex]}
          alt={`${productName} view ${currentIndex + 1}`}
          className="product-main-image"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={showPreviousImage}
              aria-label="View previous product image"
            >
              ‹
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={showNextImage}
              aria-label="View next product image"
            >
              ›
            </button>

            <span className="gallery-counter">
              {currentIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>
    </section>
  );
}

export default ProductGallery;