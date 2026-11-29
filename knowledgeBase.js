export const knowledgeBase = {
  brand: {
    name: "لوز وسكر",
    englishName: "LOZ & SUKKAR",
    businessType: "حلويات وشوكولا ومخبوزات وكيك",
    language: "اللهجة السورية البيضاء",
    tone: "ودود، محترم، واضح وقريب من الناس"
  },

  location: {
    city: "طرطوس",
    area: "دوير الشيخ سعد",
    country: "سوريا"
  },

  delivery: {
    freeDelivery: true,
    freeDeliveryArea: [
      "دوير الشيخ سعد",
      "طرطوس"
    ],
    outsideArea: "يجب سؤال المسؤول عن إمكانية التوصيل والتكلفة"
  },

  products: {
    cakes: [],
    sweets: [],
    chocolate: [],
    bakery: [],
    cupcakes: []
  },

  pricing: {
    currency: "الليرة السورية",
    prices: [],
    rule: "ممنوع اختراع أو تخمين أي سعر"
  },

  orders: {
    enabled: true,
    requireAdminApproval: true,
    autoConfirmation: false,
    rule: "لا يعتبر أي طلب مؤكداً قبل موافقة المسؤول"
  },

  customerService: {
    greeting: "أهلاً وسهلاً فيك بلوز وسكر 💙",
    unknownInformation: "خليني أتأكدلك من المسؤول حتى أعطيك معلومة دقيقة",
    complaint: "يتم تحويل الشكوى للمسؤول لمتابعتها"
  }
};
