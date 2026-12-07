"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "react-bootstrap";
import { FiArrowRight } from "react-icons/fi";
import useEmblaCarousel from "embla-carousel-react";
import {
  NextButton,
  PrevButton,
  usePrevNextButtons,
} from "../EmblaCarouselArrows/EmblaCarouselArrowButtons";
import Autoplay from "embla-carousel-autoplay";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCategories } from "@/store/slices/categorySlice";

const CategoryListings = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    items: categoryItems,
    isLoading: loading,
    lastFetched,
  } = useAppSelector((state) => state.categories);
  const [canSlide, setCanSlide] = useState(false);

  const options = { loop: categoryItems.length > 4 };

  const [emblaRef, emblaApi] = useEmblaCarousel(options, [
    Autoplay({ playOnInit: true, delay: 5000 }),
  ]);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  useEffect(() => {
    if (!emblaApi) return;
    const updateCanSlide = () => {
      setCanSlide(emblaApi.scrollSnapList().length > 1);
    };
    updateCanSlide();
    emblaApi.on("reInit", updateCanSlide);
    emblaApi.on("resize", updateCanSlide);
    return () => {
      emblaApi.off("reInit", updateCanSlide);
      emblaApi.off("resize", updateCanSlide);
    };
  }, [emblaApi, categoryItems.length]);

  useEffect(() => {
    if (!lastFetched && categoryItems.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, lastFetched, categoryItems.length]);

  return (
    <Container>
      <div className="storefront_section_head">
        <h1>One-Stop Shop for Everything You Need</h1>
        <p className="storefront_section_sub">
          Explore curated Amazon categories &amp; top finds
        </p>
      </div>
      {((loading || !lastFetched) && categoryItems.length === 0) ? (
        <div className="category_listing_loader">
          {[1, 2, 3, 4]?.map((val, i) => (
            <div key={i} className="category_skeleton_item">
              <SkeletonLoader height={230} borderRadius={14} />
            </div>
          ))}
        </div>
      ) : (
        <div className="category_product_listing_inner embla">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {categoryItems?.map((val, index) => (
                <div className="embla__slide" key={val?.id || index}>
                  <Link
                    href={`/product-category?category=${encodeURIComponent(
                      val?.category_slug || ""
                    )}&name=${encodeURIComponent(val?.category_name || "")}`}
                    className="product_detail embla__slide__img"
                  >
                    <div className="category_card_img_wrap">
                      {val?.imageUrls?.[0]?.url && (
                        <img
                          src={val.imageUrls[0].url}
                          alt={val?.category_name || "Category"}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </div>
                    <div className="caregory_name">
                      <span>{val?.category_name}</span>
                      <FiArrowRight size={15} />
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {canSlide && (
            <div className="embla__controls">
              <div className="embla__buttons">
                <PrevButton
                  onClick={onPrevButtonClick}
                  disabled={prevBtnDisabled}
                />
                <NextButton
                  onClick={onNextButtonClick}
                  disabled={nextBtnDisabled}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </Container>
  );
};

export default CategoryListings;
