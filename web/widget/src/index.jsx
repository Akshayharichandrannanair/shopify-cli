import { render } from "preact";
import CountdownTimer from "./components/CountdownTimer";

// Find all containers and render the widget
const containers = document.querySelectorAll(".countdown-timer-widget");

containers.forEach((container) => {
    const shop = container.dataset.shop;
    if (shop) {
        render(<CountdownTimer shop={shop} />, container);
    }
});
