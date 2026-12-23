import hoodieImg    from "../../../assets/images/categories/hoodies.jpg";
import tshirtImg    from "../../../assets/images/categories/tshirts.jpg";
import trackpantImg from "../../../assets/images/categories/bottomwear.jpg"; // reuse bottomwear until trackpants.jpg is added

const categories = [
  {
    id: 1,
    name: "T-Shirts",
    slug: "t-shirts",
    subtitle: "Everyday Essential",
    image: tshirtImg,
    link: "/shop?category=T-Shirts",
  },
  {
    id: 2,
    name: "Hoodies",
    slug: "hoodies",
    subtitle: "Premium Comfort",
    image: hoodieImg,
    link: "/shop?category=Hoodies",
  },
  {
    id: 3,
    name: "Trackpants",
    slug: "trackpants",
    subtitle: "Street Bottoms",
    image: trackpantImg,
    link: "/shop?category=Trackpants",
  },
];

export default categories;
