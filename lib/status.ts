export const STATUS = {
  aguardando_pagamento: "Aguardando pagamento",
  pago: "Pagamento confirmado",
  em_preparo: "Em preparo",
  enviado: "Enviado",
  pronto_retirada: "Pronto para retirada",
  entregue: "Entregue",
  cancelado: "Cancelado",
} as const;
export type Status = keyof typeof STATUS;

/** Etapas mostradas ao cliente, conforme a forma de entrega. */
export const etapas = (entrega: string): Status[] =>
  ["aguardando_pagamento", "pago", "em_preparo", entrega === "retirada" ? "pronto_retirada" : "enviado", "entregue"];
