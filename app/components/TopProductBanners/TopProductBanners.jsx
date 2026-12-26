"use client";
import useEmblaCarousel from "embla-carousel-react";
import React, { useEffect, useState } from "react";
import {
  NextButton,
  PrevButton,
  usePrevNextButtons,
} from "../EmblaCarouselArrows/EmblaCarouselArrowButtons";
import Autoplay from "embla-carousel-autoplay";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchBanners } from "@/src/store/slices/bannerSlice";

const TopProductBanners = () => {
  const dispatch = useAppDispatch();
  const {
    items: bannerItems,
    isLoading,
    lastFetched,
  } = useAppSelector((state) => state.banners);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const options = { loop: true };
  const [emblaRef, emblaApi] = useEmblaCarousel(options, [
    Autoplay({ playOnInit: true, delay: 5000 }),
  ]);

  const liveImages = (bannerItems[0]?.imageUrls || []).filter(
    (img) => img?.status !== "hidden" && img?.isVisible !== false
  );

  useEffect(() => {
    if (!lastFetched && bannerItems.length === 0) {
      dispatch(fetchBanners());
    }
  }, [dispatch, lastFetched, bannerItems.length]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (emblaApi) {
      emblaApi.reInit();
    }
  }, [emblaApi, liveImages.length]);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  const showSkeleton = (isLoading || !lastFetched) && liveImages.length === 0;

  return (
    <section className="embla_hero_slider embla">
      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container embla_banner_container">
          {showSkeleton ? (
            <div className="skeleton_loader_banner">
              <SkeletonLoader height={400} />
            </div>
          ) : (
            liveImages.map((val, index) => (
              <div className="embla__slide" key={val?.path || val?.url || index}>
                <div
                  className="slider_bg_image embla__slide__img"
                  style={{ backgroundImage: `url(${val?.url})` }}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {!showSkeleton && liveImages.length > 0 && (
        <>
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
          {liveImages.length > 1 && (
            <div className="hero_slider_dots">
              {liveImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  className={`hero_slider_dot ${
                    selectedIndex === idx ? "active" : ""
                  }`}
                  onClick={() => emblaApi?.scrollTo(idx)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default TopProductBanners;
