const wrapper = document.querySelector(".sliderWrapper");
const menuItems = document.querySelectorAll(".menuItem");

const products = [
  {
    id: 1,
    title: "Air Force",
    price: 500,
    colors: [
      {
        code: "black",
        img: "Images/air.png",
      },
      {
        code: "darkblue",
        img: "Images/air2.png",
      },
    ],
  },
  {
    id: 2,
    title: "Air Jordan",
    price: 600,
    colors: [
      {
        code: "lightgray",
        img: "Images/jordan.png",
      },
      {
        code: "green",
        img: "Images/jordan2.png",
      },
    ],
  },
  {
    id: 3,
    title: "Blazer",
    price: 109,
    colors: [
      {
        code: "lightgray",
        img: "Images/blazer.png",
      },
      {
        code: "green",
        img: "Images/blazer2.png",
      },
    ],
  },
  {
    id: 4,
    title: "Crater",
    price: 129,
    colors: [
      {
        code: "black",
        img: "Images/crater.png",
      },
      {
        code: "lightgray",
        img: "Images/crater2.png",
      },
    ],
  },
  {
    id: 5,
    title: "Hippie",
    price: 99,
    colors: [
      {
        code: "gray",
        img: "Images/hippie.png",
      },
      {
        code: "black",
        img: "Images/hippie2.png",
      },
    ],
  },
];

let choosenProduct = products[0];

const currentProductImg = document.querySelector(".productImg");
const currentProductTitle = document.querySelector(".productTitle");
const currentProductPrice = document.querySelector(".productPrice");
const currentProductColors = document.querySelectorAll(".color");
const currentProductSizes = document.querySelectorAll(".size");

let chosenColorIndex = 0;
let chosenSize = null;

function selectOption(buttons, selectedIndex) {
  buttons.forEach((button, index) => {
    const isSelected = index === selectedIndex;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-checked", String(isSelected));
  });
}

function selectColor(index) {
  chosenColorIndex = index;
  currentProductImg.src = choosenProduct.colors[index].img;
  selectOption(currentProductColors, index);
}

function selectProduct(index) {
  wrapper.style.transform = `translateX(${-100 * index}vw)`;
  choosenProduct = products[index];

  currentProductTitle.textContent = choosenProduct.title;
  currentProductPrice.textContent = "$" + choosenProduct.price;
  currentProductColors.forEach((color, colorIndex) => {
    const code = choosenProduct.colors[colorIndex].code;
    color.style.backgroundColor = code;
    color.setAttribute("aria-label", code);
  });
  selectColor(0);
}

menuItems.forEach((item, index) => {
  item.addEventListener("click", () => selectProduct(index));
});

currentProductColors.forEach((color, index) => {
  color.addEventListener("click", () => selectColor(index));
});

currentProductSizes.forEach((size, index) => {
  size.addEventListener("click", () => {
    chosenSize = size.textContent.trim();
    selectOption(currentProductSizes, index);
    productMessage.textContent = "";
  });
});

const searchForm = document.querySelector(".search");
const searchInput = document.querySelector(".searchInput");

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return;
  const index = products.findIndex(product => product.title.toLowerCase().includes(query));
  if (index === -1) {
    searchInput.setCustomValidity("No shoe matches that search.");
    searchInput.reportValidity();
    return;
  }
  selectProduct(index);
  document.getElementById("product").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", () => searchInput.setCustomValidity(""));

const productButton = document.querySelector(".productButton");
const productMessage = document.querySelector(".productMessage");
const payment = document.querySelector(".payment");
const orderSummary = document.querySelector(".orderSummary");
const payMessage = document.querySelector(".payMessage");
const payButton = document.querySelector(".payButton");
const close = document.querySelector(".close");

productButton.addEventListener("click", () => {
  if (!chosenSize) {
    productMessage.textContent = "Please choose a size first.";
    return;
  }
  const colorCode = choosenProduct.colors[chosenColorIndex].code;
  payment.elements.product.value = choosenProduct.title;
  payment.elements.color.value = colorCode;
  payment.elements.size.value = chosenSize;
  orderSummary.textContent = `${choosenProduct.title}, ${colorCode}, size ${chosenSize} - $${choosenProduct.price}`;
  payMessage.textContent = "";
  payMessage.className = "payMessage";
  payButton.disabled = false;
  payment.style.display = "flex";
  payment.scrollIntoView({ block: "center", inline: "nearest" });
  payment.elements.name.focus({ preventScroll: true });
});

close.addEventListener("click", () => {
  payment.style.display = "none";
});

payment.addEventListener("submit", async event => {
  event.preventDefault();
  payButton.disabled = true;
  payMessage.className = "payMessage";
  payMessage.textContent = "Placing your order...";

  try {
    const response = await fetch(payment.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(payment))),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");

    payMessage.classList.add("success");
    payMessage.textContent = `Order placed! Your ${result.product} (size ${result.size}) is on its way.`;
    payment.reset();
  } catch (error) {
    payMessage.classList.add("error");
    payMessage.textContent = error.message;
    payButton.disabled = false;
  }
});

selectProduct(0);
