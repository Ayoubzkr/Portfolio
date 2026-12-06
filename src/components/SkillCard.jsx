/**
 * @copyright 2024 ayoubzokri
 * @license Apache-2.0
 */
import PropTypes from "prop-types"
const SkillCard=({
    imgSrc,
    label,
    desc,
    classes = ''
})=>{
    return(
        <div className={'skill-card group ' + classes}>
            <figure className="bg-white/5 rounded-lg overflow-hidden w-12 h-12 p-2 group-hover:bg-white/10 transition-colors">
                <img src={imgSrc} alt={label} width={32} height={32} />
            </figure>
            <div>
                <h3>{label}</h3>
                <p className="text-ink-300 text-sm">
                    {desc}
                </p>
            </div>
        </div>
    )
}
SkillCard.propTypes={
    imgSrc:PropTypes.string.isRequired,
    label:PropTypes.string.isRequired,
    desc:PropTypes.string.isRequired,
    classes:PropTypes.string

}
export default SkillCard