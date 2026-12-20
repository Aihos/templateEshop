import { Github } from "@medusajs/icons";
import { Button, Heading } from "@modules/common/components/ui";
import ProductRail from "../featured-products/product-rail";
const Hero = () => {
  return (
    <div className="h-[100vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="inset-0 z-10 flex flex-row w-full h-full justify-around items-center text-center small:p-32 gap-6">
       <div>

        <span>
          <Heading
            level="h1"
            className="text-3xl leading-10 text-ui-fg-base font-normal"
          >
           Store template OHIA
          </Heading>
          <Heading
            level="h2"
            className="text-3xl leading-10 text-ui-fg-subtle font-normal"
          >
           Bien le bonsoir
          </Heading>
        </span>
        <div className="flex flex-row justify-between gap-4">

        <a href="https://github.com/medusajs/dtc-starter" target="_blank">
          <Button variant="secondary">
            View on GitHub <Github />
          </Button>
        </a>
        <a href="https://github.com/medusajs/dtc-starter" target="_blank">
          <Button variant="secondary">
            View on GitHub <Github />
          </Button>
        </a>
        </div>
       </div>
       <div>fhujdezshfsd</div>

      </div>
    </div>
  );
};

export default Hero;
