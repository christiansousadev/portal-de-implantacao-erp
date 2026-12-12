import { NextRequest, NextResponse } from "next/server";
import {
  alterar,
  consultar,
  entrar,
  sessao,
  Falha
} from "../../../server/projeto.mjs";
export const dynamic = "force-dynamic";
function falha(e) {
  return NextResponse.json(
    { erro: e instanceof Falha ? e.message : "Falha ao acessar o projeto." },
    { status: e instanceof Falha ? e.status : 500 }
  );
}
async function usuario(r: NextRequest) {
  return sessao(r.cookies.get("impl_sessao")?.value || "");
}
export async function GET(r: NextRequest) {
  try {
    return NextResponse.json(await consultar(await usuario(r)));
  } catch (e) {
    return falha(e);
  }
}
export async function POST(r: NextRequest) {
  try {
    const corpo = await r.json();
    if (corpo.acao === "entrar") {
      const token = await entrar(corpo.papel, corpo.pin);
      const resposta = NextResponse.json(await consultar(await sessao(token)));
      resposta.cookies.set("impl_sessao", token, {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: 28800
      });
      return resposta;
    }
    return NextResponse.json(
      await alterar(await usuario(r), corpo.acao, corpo)
    );
  } catch (e) {
    return falha(e);
  }
}
