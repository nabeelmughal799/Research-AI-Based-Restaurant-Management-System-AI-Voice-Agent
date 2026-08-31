import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomeBasic.css';

function HomeBasic() {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev === 2 ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  function nextSlide() {
    setIndex((prev) => (prev === 2 ? 0 : prev + 1));
  }

  function prevSlide() {
    setIndex((prev) => (prev === 0 ? 2 : prev - 1));
  }

  let slideImage = '/images/deserts.jpg';
  let slideHeading = 'Delicious Desserts';
  let slideText = 'Order it online even now!';
  let slideButton = 'ORDER NOW';

  if (index === 1) {
    slideImage = '/images/BBQ.jpg';
    slideHeading = 'Special BBQ';
    slideText = 'Fresh and Hot BBQ Available!';
    slideButton = 'ADD TO CART';
  } else if (index === 2) {
    slideImage = '/images/biryani.jpg';
    slideHeading = 'Delicious Biryani';
    slideText = 'Enjoy the Taste of Biryani!';
    slideButton = 'GET IT NOW';
  }

  return (
    <section className="home-basic-wrapper">
      <div className="home-basic">
        <img
          src={slideImage}
          className="home-basic__slider-image"
          alt={slideHeading}
        />

        <div className="home-basic__overlay">
          <div className="home-basic__grid">
            <div className="home-basic__logo-box">
              <div className="home-basic__circle" />
              <h1>BAITHAK</h1>
            </div>

            <div className="home-basic__content-box">
              <h2>{slideHeading}</h2>
              <p>{slideText}</p>
              <button 
                type="button"
                onClick={() => navigate('/menu')}
              >
                {slideButton}
              </button>
            </div>

            <div className="home-basic__arrow-box">
              <button type="button" onClick={prevSlide} className="home-basic__arrow" aria-label="Previous slide">
                &#10094;
              </button>
              <button type="button" onClick={nextSlide} className="home-basic__arrow" aria-label="Next slide">
                &#10095;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeBasic;
