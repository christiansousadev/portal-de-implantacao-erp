"""Reproduz a demonstração local e salva as imagens do README.

Execute com a aplicação ativa e uma base de demonstração nova.
Dependência opcional: pip install playwright; python -m playwright install chromium.
"""

import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

PASTA = Path(__file__).parent


with sync_playwright() as playwright:
    navegador = playwright.chromium.launch()
    pagina = navegador.new_page(viewport={"width": 1080, "height": 900}, locale="pt-BR")
    pagina.goto(os.getenv("DEMO_URL", "http://127.0.0.1:8708"))
    pagina.get_by_role("button", name="Entrar como Caio, consultor").click()
    expect(pagina.get_by_text("FIN-02 aguarda aprovação do cliente.")).to_be_visible()
    pagina.screenshot(path=PASTA / "pendencias.png", full_page=True)
    pagina.get_by_role("button", name="Registrar evidência").click()
    pagina.get_by_role("button", name="Encerrar pendência").click()
    pagina.get_by_role("button", name="Entrar como Bia, cliente").click()
    pagina.get_by_role("article").filter(has_text="FIN-02").get_by_role(
        "button", name="Registrar aprovado"
    ).click()
    pagina.get_by_role("button", name="Aceitar entrada em produção").click()
    expect(
        pagina.get_by_text("Entrada em produção aceita", exact=False).last
    ).to_be_visible()
    pagina.screenshot(path=PASTA / "aceite.png", full_page=True)
    navegador.close()
