export const site = {
  name: "Material Flow Conveyor and Automation",
  domain: "MFConveyor.com",
  origin: "https://mfconveyor.com",
  tagline: "Flow That Moves Industry Forward",
  phone: "+91 98765 43210",
  whatsapp: "+91 98765 43210",
  email: "hello@mfconveyor.com",
  address: "IMT Manesar, Gurugram, Haryana, India",
  logo: "/mfconveyor-logo.png",
};
export const contact = {
  phone: "tel:" + site.phone.replace(/\s/g, ""),
  whatsapp: "https://wa.me/" + site.whatsapp.replace(/\D/g, ""),
  email: "mailto:" + site.email,
  map: "https://maps.google.com/?q=" + encodeURIComponent(site.address),
};
