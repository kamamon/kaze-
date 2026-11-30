# Thousand Lives 3D / Hi3D 移行・試作版

既存の世界生成・町・ダンジョン・戦闘・セーブを正とし、Three.js r170の描画だけを追加。
3D/2Dボタンで切替。WebGLまたはライブラリ読込の失敗時は2Dに戻る。既存十字キー、行動、メニュー、マップ、コマンド戦闘を維持。3D画面のタップは地面へのレイキャストから元の移動処理へ渡す。3Dの移動は既存マス単位で、自由移動・物理衝突・完全な3D戦闘AIはまだ実装しない。

## Hi3D素材
- `assets/3d/manifest.json` の monsters はDBの魔物ID、families は種族ID、props は下記の地物ID。
- 例: `"monsters":{"j1":{"file":"monsters/j1.glb","height":0.9,"yaw":0}}`
- GLBはY-up、足元原点、正面+Zが推奨。heightはゲーム内高さ、yawはY軸回転（度）。GLB内にidle/attack/hitクリップがある場合は優先使用。Hi3Dの出力には骨格・モーションがあると仮定しない。未登録/読込失敗は仮形状。魔物ごとの専用素材がなければ、種族モデルを登録できる。
- 主人公・NPC: hero, npc。樹木: tree, pine, palm, dead, sakura。岩: rock, crystal, lava_rock, ore。建築: building_house, building_castle, building_church, building_inn, building_weapon, building_armor, building_item, building_tavern, building_guild, building_smith 等（施設ID）。遺跡: site_cave, site_ruins, site_tower 等。
- 大きな地形の一枚メッシュではなく、衝突判定を既存マップに合わせて、岩、樹木、建築、洞窟入口等を分割したGLBで配置する。地面・壁は既存グリッドを立体化する。Hi3D素材の追加時に当たり判定がずれないことを検証する。
- ゲーム内の開発者コンソールで `SL3D.catalog()`、`SL3D.exportCatalog()`、`SL3D.exportReference('j1')`。参考画像は既存ドット絵を拡大したもので、Hi3D投入前に高解像度の正面・側面等の原画へ描き直すことを推奨。
- 先行制作: 13種族（jelly/beast/bird/plant/bug/undead/demon/dragon/material/aquatic/humanoid/elemental/metal）、草原、森、山、砂漠、雪原、沼地、火山、水晶地帯、街・城・洞窟のモジュール。専用魔物IDはカタログに従い順次追加。
- スマートフォン向けは低ポリ化、テクスチャ1024程度、1体1〜5万三角形を目安。Hi3D生出力は非常に高密度なためBlender等で簡略化・リギング後に本番へ。現試作のGLTFLoaderは通常GLB向け（Draco/KTX2圧縮未対応）。
- 生成APIは認証・クレジットが必要。開発PCでのみ実行する。キーをHTML・GitHub・チャットへ置かない。
- `python -m pip install requests`
- 環境変数 HI3D_ACCESS_KEY と HI3D_SECRET_KEY を設定し、`python tools/hi3d.py submit input.png monsters/j1.glb` で有料タスク作成、保存されたIDから `python tools/hi3d.py collect TASK_ID monsters/j1.glb` で結果確認/取得。タスクを再提出せず既存IDを使う。
- 出力を最適化・検証してmanifestに登録後、GitHubに追加する。生成結果の期限付きURLをmanifestに直接登録しない。
- 3Dモードは別のlocalStorage設定でありゲームのセーブ構造は変更しない。
- リファレンス: https://docs.hi3d.ai/en/api/getting-started/quickstart

## 検証
`node --check src/sl3d.js` と `node tests/sl34.test.cjs`。
ブラウザ/WebGL/iOS実機での動作検証は別途必須。3D表示は試作であり、Hi3Dの実生成物は含まない。
