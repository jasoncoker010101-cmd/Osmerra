export function buildLeaves(book){
  const all=[{kind:"title"},{kind:"preface"},{kind:"contents"}];
  const chapters=book.chapters.map(chapter=>{
    const index=all.length;all.push({kind:"chapter",chapter});return {chapter,index};
  });
  all.push({kind:"ending"},{kind:"archive"});
  return {all,chapters};
}

export function renderLeaf(node,item,index,reading,{data,el,button,go,externalRecord,sourcePath,visitor,checkPageOverflow,nextBook}){
  node.replaceChildren();node.scrollTop=0;node.hidden=!item;
  if(!item)return;
  const {book}=reading, edition=book.edition;
  const folio=String(index+1).padStart(2,"0");
  if(item.kind==="title"){
    const cover=el("div",`title-leaf title-${book.section}`);cover.style.setProperty("--binding",book.coverColor);
    const ornaments={geography:"✥",bestiary:"❦",history:"◈",peoples:"✧",magic:"◇",archives:"✦"};
    cover.append(el("span","book-device",ornaments[book.section]),el("p","folio","GRAND LIBRARY · EDITORIAL EDITION"),
      el("h3",null,book.title),el("p","book-subtitle",edition.subtitle),el("span","book-rule"),el("p","fine-print","No historical author is attributed."));
    node.append(cover);return;
  }
  node.append(el("p","folio",`${folio} / ${item.kind==="archive"?"SOURCE DESK":book.title.toUpperCase()}`));
  if(item.kind==="preface"){node.append(el("h3",null,"Preface"),el("p","book-narrative drop-cap",edition.preface));return;}
  if(item.kind==="contents"){
    node.append(el("h3",null,"Contents"));
    const list=el("ol","chapters");
    for(const {chapter,index} of reading.chapters){
      const li=el("li");li.append(button(chapter.edition.heading,()=>go(index),"chapter"),el("span","fine-print",String(index+1)));list.append(li);
    }
    node.append(list);return;
  }
  if(item.kind==="ending"){
    const related=data.books.find(b=>b.id===edition.relatedBook);
    if(book.chapters.every(c=>visitor.store.has("read",`${book.id}/${c.id}`)))visitor.store.add("finished",book.id);
    node.append(el("h3",null,"Closing note"),el("p","book-narrative drop-cap",edition.ending));
    if(related)node.append(el("p","folio","COMPANION READING"),el("p",null,`${related.title} · ${related.location}`),
      button("Open the related edition",()=>nextBook(related)));
    return;
  }
  if(item.kind==="archive"){
    node.append(el("h3",null,"Archival notes"),el("p",null,"The editorial prose is an interpretation. The passages below are the authority for each chapter and retain their original labels."));
    const list=el("ol","archive-references");
    for(const chapter of book.chapters){
      const li=el("li");
      li.append(el("span","status",chapter.status),el("strong",null,chapter.title),externalRecord("Open the website record ↗",chapter.url),
        externalRecord("Master Bible passage ↗",`https://github.com/jasoncoker010101-cmd/Osmerra/blob/main/world-bible/Osmerra_World_Bible_Master.md#L${chapter.sourceLine}`));
      for(const r of chapter.related)li.append(externalRecord(r.title+" ↗",sourcePath("/Osmerra"+r.url)));
      list.append(li);
    }
    node.append(list,externalRecord("How to read source statuses ↗","../records/index.html#status-key"));
    if(["geography","archives"].includes(book.section))node.append(document.createTextNode(" · "),externalRecord("Map Room ↗","../maps/index.html"));
    return;
  }
  const {chapter}=item, text=el("div","book-narrative drop-cap");
  node.append(el("h3",null,chapter.edition.heading));
  if(!chapter.edition.current){
    node.append(el("p",null,"This chapter is being revised. In the meantime, consult the source."),externalRecord("Read the current archive record ↗",chapter.url));
    return;
  }
  text.innerHTML=chapter.edition.narrative;
  node.append(text);visitor.store.add("read",`${book.id}/${chapter.id}`);
  if(chapter.id==="great-continent-and-eastern-ocean"){
    const figure=el("figure","book-figure"),map=el("img");map.src="../assets/library/candidate-exhibit.png";map.alt="Present-day candidate relief, not an approved coastline.";
    figure.append(map,el("figcaption",null,"Study plate · proposed relief, not a definitive survey"));node.append(figure);
  }
  const diagrams={"magic-innate-and-learned-forms":["Innate access","Overlap not established","Learned access"],
    "cosmology-and-ancient-history":["Ancient civilization","Earlier than →","Later kingdoms"],
    "potential-non-person-magic-bearers":["Creatures","Objects or places","Other entities"]};
  if(diagrams[chapter.id]){
    const diagram=el("div","book-diagram");for(const tag of diagrams[chapter.id])diagram.append(el("span",null,tag));node.append(diagram);
  }
  if(chapter.id==="northern-river-four-stage-flood-cycle"){
    const steps=el("ol","edition-stages");
    for(const s of ["Colder and drier · generally low","Warming · thaw conditional","Moist · greater rain peak","Cooling · recession"])steps.append(el("li",null,s));
    node.append(steps);
  }
  if(chapter.id==="snowmelt-dependency"){
    const margin=el("aside","margin-note");
    margin.append(button(visitor.store.has("discoveries","thaw-note")?"Reread the tucked slip":"Unfold the tucked slip",()=>{
      if(!visitor.discover("thaw-note",{overlay:true}))return;
      const d=data.discoveries.find(i=>i.id==="thaw-note");
      margin.replaceChildren(el("span","status",d.label),el("p",null,d.note),externalRecord("Read the source record ↗",d.url));
      checkPageOverflow();
    }));node.append(margin);
  }
}
