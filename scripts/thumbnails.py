"""Render the catalogue icons from the game's own WebGL scene. Start npm start first."""
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader"],
    )
    page = browser.new_page()
    page.goto("http://localhost:" + os.getenv("PORT", "3000"))
    page.locator("[data-go=library]").click()
    page.evaluate("""async () => {
      let src=await (await fetch('/models.mjs')).text()
      src=src.replaceAll('from "./','from "' + location.origin+'/')
             .replaceAll('requestAnimationFrame(render);','')
      src+='; export {render}'
      window.catalogueRenderer=await import(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))
      Object.assign(document.querySelector('canvas').style,{width:'332px',height:'352px'})
    }""")
    for i in range(1,101):
        frame = page.evaluate("""id=>{
          const {show,render}=catalogueRenderer
          show('solo',[id])
          render(400+Math.ceil(performance.now()/(Math.PI*2500))*Math.PI*2500)
          return document.querySelector('canvas').toDataURL('image/webp',0.91)
        }""",i)
        data = base64.b64decode(frame.split(",")[1])
        assert data[8:12] == b"WEBP" and len(data)>1500
        Path("public",f"toy-{i}.webp").write_bytes(data)
    browser.close()
