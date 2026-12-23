import { Navbar, Footer }  from "../../components/layout";
import ClotheslineHero       from "../../components/home/ClotheslineHero";
import CategoryRow           from "../../components/home/Categories/Categories";
import NewArrivals           from "../../components/home/NewArrivals/NewArrivals";
import BestSellers           from "../../components/home/BestSellers/BestSellers";
import Newsletter            from "../../components/home/Newsletter/Newsletter";

const Home = () => (
  <>
    <Navbar />
    <main>
      <ClotheslineHero />
      <CategoryRow />
      <NewArrivals />
      <BestSellers />
      <Newsletter />
    </main>
    <Footer />
  </>
);

export default Home;
