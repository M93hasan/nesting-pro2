import {BLOCK_REGIONS,BLOCK_DEVICES,isSafeImageSource,type BlockRegion,type DesignBlock} from './design-blocks';
import type {DesignZone,ZoneStyle} from './design-zone-styles';
import type {Design} from './design-studio-draft';
import {draggableZones,movementLimit,zoneNames} from './design-studio-zones';

function RangeField({label,ariaLabel,value,min,max,unit='',onChange}:{label:string;ariaLabel:string;value:number;min:number;max:number;unit?:string;onChange:(value:number)=>void}) {
  return <label className="editor-slider-label"><span>{label}</span><output>{value}{unit}</output><input aria-label={ariaLabel} type="range" min={min} max={max} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>;
}

export default function DesignStudioInspector({design,selectedBlock,selectedZone,selectedDetail,zoneStyle,modifyBlock,setStorageError,shiftBlock,duplicateBlock,removeBlock,changeZoneStyle,apply,resetZone}: {
  design: Design;
  selectedBlock: DesignBlock | undefined;
  selectedZone: DesignZone;
  selectedDetail: string;
  zoneStyle: ZoneStyle;
  modifyBlock: (patch:Partial<DesignBlock>)=>void;
  setStorageError: (message:string)=>void;
  shiftBlock: (delta:number)=>void;
  duplicateBlock: ()=>void;
  removeBlock: ()=>void;
  changeZoneStyle: (key:keyof ZoneStyle,value:string|number)=>void;
  apply: (patch:Partial<Design>)=>void;
  resetZone: ()=>void;
}) {
  return <aside className="editor-inspector" aria-label="Seçili öğe özellikleri">
        <div className="editor-inspector-head"><small>ÖZELLİKLER</small><strong>{selectedBlock?selectedBlock.text||'Ayraç':zoneNames[selectedZone]}</strong><span>{selectedBlock?'Eklenen '+selectedBlock.kind+' bileşeni':selectedDetail?'Seçilen kontrol: '+selectedDetail:'Gerçek uygulama bileşeni'}</span></div>
        <div className="editor-inspector-scroll">
          {selectedBlock?<div className="editor-block-inspector">
            <div className="editor-property-group"><div className="editor-property-title">Öğe içeriği</div>
              {selectedBlock.kind!=='divider'&&<label className="editor-text-field">Metin / açıklama<input aria-label="Bileşen metni" type="text" maxLength={160} value={selectedBlock.text} onChange={e=>modifyBlock({text:e.target.value})}/></label>}
              <label className="editor-text-field">Yerleşeceği bölüm<select aria-label="Bileşen bölgesi" value={selectedBlock.region} onChange={e=>modifyBlock({region:e.target.value as BlockRegion,x:0,y:0})}>{BLOCK_REGIONS.map(region=><option key={region} value={region}>{region}</option>)}</select></label>
              {selectedBlock.kind==='button'&&<label className="editor-text-field">Bağlantı adresi (site içi)<input aria-label="Buton bağlantısı" type="text" value={selectedBlock.href??'/'} maxLength={80} onChange={e=>modifyBlock({href:e.target.value})}/></label>}
              {selectedBlock.kind==='image'&&<>
                <label className="editor-text-field">Hazır görsel<select aria-label="Bileşen görseli" value={['/serula-logo.svg','/corel-button-logo.svg'].includes(selectedBlock.src??'')?selectedBlock.src:'/serula-logo.svg'} onChange={e=>modifyBlock({src:e.target.value})}><option value="/serula-logo.svg">Serula logosu</option><option value="/corel-button-logo.svg">CorelDRAW logosu</option></select></label>
                <label className="editor-text-field">Görsel adresi (HTTPS veya site içi)<input key={selectedBlock.id+'-image'} aria-label="Özel görsel adresi" type="url" maxLength={300} defaultValue={selectedBlock.src??'/serula-logo.svg'} onBlur={e=>{const value=e.target.value.trim();if(isSafeImageSource(value)){modifyBlock({src:value});setStorageError('');}else setStorageError('Görsel adresi geçersiz. HTTPS PNG/JPG/WebP veya site içi görsel yolu kullan.');}}/></label>
              </>}
            </div>
            <div className="editor-property-group"><div className="editor-property-title">Görünüm</div>
              <label className="editor-color-field">Yazı rengi<input aria-label="Bileşen yazı rengi" type="color" value={selectedBlock.color??'#24354f'} onChange={e=>modifyBlock({color:e.target.value})}/></label>
              <label className="editor-color-field">Arka plan<input aria-label="Bileşen arka planı" type="color" value={selectedBlock.background??'#ffffff'} onChange={e=>modifyBlock({background:e.target.value})}/></label>
              {([['fontSize','Yazı boyutu',10,36],['padding','Boşluk',0,48],['radius','Köşe',0,40],['width','Genişlik',40,650],['opacity','Saydamlık',0,100]] as const).map(([key,label,min,max])=>{
                const value=selectedBlock[key]??(key==='opacity'?100:key==='width'?200:key==='fontSize'?14:8);
                return <RangeField key={key} label={label} ariaLabel={'Bileşen '+label} value={value} min={min} max={max} onChange={value=>modifyBlock({[key]:value})}/>;
              })}
              <RangeField label="Kenarlık kalınlığı" ariaLabel="Bileşen kenarlık kalınlığı" value={selectedBlock.borderWidth??0} min={0} max={8} unit="px" onChange={value=>modifyBlock({borderWidth:value})}/>
              <label className="editor-color-field">Kenarlık rengi<input aria-label="Bileşen kenarlık rengi" type="color" value={selectedBlock.borderColor??'#d7deea'} onChange={e=>modifyBlock({borderColor:e.target.value})}/></label>
              <label className="editor-text-field">Yazı tipi<select aria-label="Bileşen yazı tipi" value={selectedBlock.fontFamily??'system'} onChange={e=>modifyBlock({fontFamily:e.target.value as DesignBlock['fontFamily']})}><option value="system">Sistem</option><option value="serif">Serif</option><option value="mono">Monospace</option></select></label>
              <label className="editor-text-field">Animasyon<select aria-label="Bileşen animasyonu" value={selectedBlock.animation??'none'} onChange={e=>modifyBlock({animation:e.target.value as DesignBlock['animation']})}><option value="none">Yok</option><option value="fade">Yumuşak giriş</option><option value="slide">Açılarak giriş</option></select></label>
              <label className="editor-text-field">Hizalama<select aria-label="Bileşen hizalama" value={selectedBlock.align??'left'} onChange={e=>modifyBlock({align:e.target.value as DesignBlock['align']})}><option value="left">Sol</option><option value="center">Orta</option><option value="right">Sağ</option></select></label>
            </div>
            <div className="editor-property-group"><div className="editor-property-title">Konum · sürükle-bırak</div>
              {([['x','Yatay konum'],['y','Dikey konum']] as const).map(([key,label])=><RangeField key={key} label={label} ariaLabel={'Bileşen '+label} value={selectedBlock[key]??0} min={-300} max={300} unit=" px" onChange={value=>modifyBlock({[key]:value})}/>)}
              <button type="button" onClick={()=>modifyBlock({x:0,y:0})}>Konumu sıfırla</button>
            </div>
            <div className="editor-property-group"><div className="editor-property-title">Responsive görünürlük</div>
              {BLOCK_DEVICES.map(dev=><label key={dev} className="editor-device-toggle"><input type="checkbox" aria-label={'Bileşen '+dev+' göster'} checked={(selectedBlock.devices??[...BLOCK_DEVICES]).includes(dev)} onChange={e=>{const original=selectedBlock.devices??[...BLOCK_DEVICES];const next=e.target.checked?[...original,dev]:original.filter(v=>v!==dev);if(next.length)modifyBlock({devices:next});}}/>{dev}</label>)}
              <label className="editor-device-toggle"><input type="checkbox" aria-label="Bileşeni gizle" checked={!!selectedBlock.hidden} onChange={e=>modifyBlock({hidden:e.target.checked})}/>Gizle</label>
            </div>
            <div className="editor-block-actions">
              <button type="button" onClick={()=>shiftBlock(-1)}>↑ Üste taşı</button><button type="button" onClick={()=>shiftBlock(1)}>↓ Alta taşı</button>
              <button type="button" onClick={duplicateBlock}>Çoğalt</button>
              <button type="button" className="editor-delete" onClick={removeBlock}>Sil</button>
            </div>
          </div>:<>
          <div className="editor-property-group"><div className="editor-property-title">Görünüm <span>◫</span></div>
            <label className="editor-color-field"><span>Arka plan rengi</span><span className="editor-color-control"><input aria-label="Seçili öğe arka plan rengi" type="color" value={zoneStyle.background??design.panel} onChange={e=>changeZoneStyle('background',e.target.value)}/><code>{zoneStyle.background??design.panel}</code></span></label>
            <label className="editor-color-field"><span>Yazı rengi</span><span className="editor-color-control"><input aria-label="Seçili öğe yazı rengi" type="color" value={zoneStyle.color??'#222a36'} onChange={e=>changeZoneStyle('color',e.target.value)}/><code>{zoneStyle.color??'#222a36'}</code></span></label>
          </div>
          {draggableZones.includes(selectedZone)&&<div className="editor-property-group">
            <div className="editor-property-title">Öğe konumu <span>↔</span></div>
            <p className="editor-position-hint">Önizleme ekranında seçili öğeyi sürükle. Konum değişiklikleri kayda ve geri alma geçmişine dahil edilir.</p>
            {([['offsetX','Yatay (X)','yatay'],['offsetY','Dikey (Y)','dikey']] as const).map(([key,label,axis])=><RangeField key={key} label={label} ariaLabel={['runButton','corelButton','downloadButton'].includes(selectedZone)?'Seçili buton '+axis+' konumu':'Seçili öğe '+axis+' konumu'} value={zoneStyle[key]??0} min={-movementLimit(selectedZone)} max={movementLimit(selectedZone)} unit=" px" onChange={value=>changeZoneStyle(key,value)}/>)}
            <button type="button" onClick={()=>apply({zoneStyles:{...design.zoneStyles,[selectedZone]:{...zoneStyle,offsetX:0,offsetY:0}}})}>Buton konumunu sıfırla</button>
          </div>}
          <div className="editor-property-group"><div className="editor-property-title">Boyut ve boşluk <span>▦</span></div>
            <RangeField label="İç boşluk" ariaLabel="Seçili öğe iç boşluk" value={zoneStyle.spacing??design.spacing} min={0} max={48} unit=" px" onChange={value=>changeZoneStyle('spacing',value)}/>
            <RangeField label="Köşe yuvarlaklığı" ariaLabel="Seçili öğe köşe yarıçapı" value={zoneStyle.radius??design.radius} min={0} max={32} unit=" px" onChange={value=>changeZoneStyle('radius',value)}/>
          </div>
          <div className="editor-property-group"><div className="editor-property-title">Tipografi <span>𝘼</span></div>
            {['header','parts','canvas','material','runButton','corelButton','downloadButton'].includes(selectedZone)&&<label className="editor-text-field">Bölüm başlığı / metni<input type="text" aria-label="Seçili bölüm başlığı" maxLength={80} value={zoneStyle.text??''} placeholder={zoneNames[selectedZone]} onChange={e=>changeZoneStyle('text',e.target.value)}/></label>}

            <RangeField label="Yazı boyutu" ariaLabel="Seçili öğe yazı boyutu" value={zoneStyle.fontSize??design.fontSize} min={11} max={24} unit=" px" onChange={value=>changeZoneStyle('fontSize',value)}/>
          </div>
          <div className="editor-property-group"><div className="editor-property-title">Efektler <span>◈</span></div>
            <RangeField label="Gölge yoğunluğu" ariaLabel="Seçili öğe gölge" value={zoneStyle.shadow??0} min={0} max={32} onChange={value=>changeZoneStyle('shadow',value)}/>
          </div>
          <div className="editor-property-group"><div className="editor-property-title">Genel tema</div>
            <label className="editor-color-field"><span>Sayfa arka planı</span><span className="editor-color-control"><input type="color" aria-label="Sayfa arka planı" value={design.background} onChange={e=>apply({background:e.target.value})}/><code>{design.background}</code></span></label>
            <label className="editor-color-field"><span>Vurgu rengi</span><span className="editor-color-control"><input type="color" aria-label="Vurgu rengi" value={design.accent} onChange={e=>apply({accent:e.target.value})}/><code>{design.accent}</code></span></label>
          </div>
          <button type="button" className="editor-reset-props" onClick={resetZone}>↺ Seçili bileşenin ayarlarını sıfırla</button>
          </>}
        </div>
      </aside>;
}
