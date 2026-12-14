
import { Link } from "react-router-dom";

function CategoryCard({ name, image, description }) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(name)}`}
      className="category-card"
    >
      {image ? (
        <img src={image} alt={name} />
      ) : (
        <div className="category-card-placeholder" aria-hidden="true">
          {name?.slice(0, 1)}
        </div>
      )}
      <div>
        <h3>{name}</h3>
        {description && <p>{description}</p>}
      </div>
    </Link>
  );
}

export default CategoryCard;
