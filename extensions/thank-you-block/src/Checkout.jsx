import {
  BlockStack,
  reactExtension,
  Text,
  Grid,
  useApi,
  View,
  Image,
  useShippingAddress,
  Link,
  useSettings,
  useAppMetafields,
} from "@shopify/ui-extensions-react/checkout";
import { Button } from "@shopify/ui-extensions/checkout";
import { useEffect, useState } from "react";

// 1. Choose an extension target
const thankYouBlock = reactExtension("purchase.thank-you.block.render", () => (
  <Extension />
));
export { thankYouBlock };
const orderStatusBlock = reactExtension(
  "customer-account.order-status.block.render",
  () => <Extension />
);
export { orderStatusBlock };

function Extension() {
  // 2. Use the extension API to gather context from the checkout and shop
  const { buyerIdentity, shop, query } = useApi();
  const [token, setToken] = useState(null);
  //  const { firstName, email, phone } = useCustomer();
  //const { customer, email, phone } = buyerIdentity;
  const { email, phone, firstName, lastName } = buyerIdentity;
  let endpoint =
    useAppMetafields({
      namespace: "reward-metafields",
      key: "endpoint",
    }) || {};
  let redirect_url =
    useAppMetafields({
      namespace: "reward-metafields",
      key: "redirect_url",
    }) || {};
  let org_token =
    useAppMetafields({
      namespace: "reward-metafields",
      key: "org_token",
    }) || {};
  const shippingAddress = useShippingAddress();
  const redirectUrl =
    redirect_url.value || "https://treasure-vegeta.getnitro.co.in";

  function redirectToRewards() {
    // 4. Redirect to the rewards page
    const url = `https://stage-rewards-ui.getnitro.co.in/?email=${email}&phone=${phone}&firstName=${firstName}&lastName=${lastName}`;
    window.open(url, "_blank");
  }

  function getUserIdentifier() {
    console.log("getContactUid", phone, email, shippingAddress);

    const phoneValue = phone?.current || shippingAddress?.phone;
    if (phoneValue) return btoa(phoneValue);

    let emailValue = email?.current || shippingAddress?.email;
    !!emailValue && (emailValue = btoa(emailValue));
    return emailValue || null;
  }
  useEffect(() => {
    //console.log("in useEffect", redirectUrl, shippingAddress);
    async function fetchToken() {
      endpoint = endpoint.value || "https://treasure-vegeta-be.getnitro.co.in/";
      let url = `${endpoint}v1/generate/slt/`;
      url += `${getUserIdentifier()}`;
      console.log("before fetch:url", url);
      let res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      console.log("after fetch", res);
      let data = await res.json();
      console.log("data", data);
      setToken(data.token);
      console.log("token", data.token);
    }
    fetchToken();
    //const url = `https://stage-rewards-ui.getnitro.co.in/?email=${email}&phone=${phone}&firstName=${firstName}&lastName=${lastName}`;
  }, []);
  //window.location
  // 3. Render a UI
  return (
    <BlockStack
      background="subdued"
      border="base"
      borderWidth="base"
      borderRadius="base"
      borderColor="subdued"
      shadow="base"
      padding="base"
    >
      <Grid columns={["30%", "fill"]} spacing="loose">
        <View>
          <Image
            source="https://cdn.shopify.com/s/files/1/0604/7655/5377/files/fd2c1a96b654e220d09525f006482477.gif?v=1746432062"
            aspectRation="1"
            fit
          ></Image>
        </View>
        <View>
          <BlockStack spacing="tight">
            <Text
              size="medium"
              fontWeight="bold"
              color="accent"
              marginBottom="base"
            >
              Vip Perks Unlocked!
            </Text>
            <Text size="default" color="subdued" marginBottom="base">
              {shippingAddress?.firstName || shippingAddress?.lastName}, you
              rock! Here are your personalized coupons—redeem them at any
              partner store on your next spree. Let the savings begin!
            </Text>
          </BlockStack>
        </View>
      </Grid>
      <Link
        appearance="button"
        cornerRadius="full"
        size="medium"
        width="full"
        color="success"
        to={`${redirectUrl}/verify?t=${token}&uid=${getUserIdentifier()}`}
        external
      >
        View Rewards
      </Link>
    </BlockStack>
  );
}
