const mainImage = document.querySelector(".default .main-img img");
const thumbnails = document.querySelectorAll(".default .thumb-list div img");

thumbnails.forEach((thumb, index) => {
  thumb.addEventListener("click", () => {
    // Change the main image source to the clicked thumbnail
    mainImage.src = thumb.src;

    // Remove "active" class from all thumbnails and add it to the clicked one
    document.querySelector(".default .thumb-list .active").classList.remove("active");
    thumb.parentElement.classList.add("active");
  });
});
