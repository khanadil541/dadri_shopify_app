import { register } from "@shopify/web-pixels-extension";

register(async function ({ analytics, browser, init, settings }) {
  // Bootstrap and insert pixel script tag here
  const uid = await browser.cookie.get("nitrox");
  const biscuit = await browser.cookie.get("biscuit-id");
  analytics.subscribe("checkout_completed", (event) => {
    console.log("checkout_completed", event);
    const chckeoutData = event.data.checkout;
    const { email, phone, lineItems, order } = chckeoutData;
    const endpoint = "https://vegeta-cc.getnitro.co.in";
    const payload = {
      email,
      phone,
      lineItems,
      order,
      biscuit,
    };
    //self.postMessage(data);

    fetch(`${endpoint}/v1/pixel/checkout/${settings.orgToken}/${uid}`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    });
  });
  analytics.subscribe("all_events", (event) => {
    console.log("page view", event);
  });
});
