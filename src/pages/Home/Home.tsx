import HeroBanner from "./components/HeroBanner";
import LanguageStrip from "./components/LanguageStrip";
import RowContainer from "../../components/movie/RowContainer";
import { useSEO } from "../../hooks/useSEO";

const Home = () => {
  useSEO({
    title: "CinemaPot - Free Movie & Series Streaming",
    description:
      "Watch trending movies and TV series on CinemaPot with multi-language discovery, watch history, and fast streaming.",
    path: "/",
  });

  return (
    <div className="text-white bg-[#161616]">
      <HeroBanner />
      <div className="relative z-10 bg-[#161616] pb-24 md:pb-12">
        <LanguageStrip />
        <RowContainer />
      </div>
    </div>
  );
};


export default Home;
